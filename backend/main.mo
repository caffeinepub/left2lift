import Map "mo:core/Map";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Int "mo:core/Int";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Migration "migration";

(with migration = Migration.run)
actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type FoodType = {
    #rice;
    #curry;
    #bread;
    #desserts;
    #vegetables;
    #meat;
    #seafood;
    #dairy;
    #beverages;
  };

  type StorageCondition = {
    #refrigerated;
    #roomTemperature;
    #hot;
  };

  type SpoilagePrediction = {
    safetyStatus : { #safe; #unsafe };
    remainingSafeHours : Int;
    predictedAt : Time.Time;
  };

  type AppUserRole = {
    #hotel;
    #ngo;
    #admin;
  };

  type UserProfile = {
    name : Text;
    role : AppUserRole;
    contact : Text;
  };

  type HotelProfile = {
    name : Text;
    address : Text;
    latitude : Float;
    longitude : Float;
    contact : Text;
  };

  type NGOPreferences = {
    foodTypes : [FoodType];
    capacityKgPerDay : Float;
  };

  type NGOProfile = {
    name : Text;
    address : Text;
    latitude : Float;
    longitude : Float;
    contact : Text;
    preferences : NGOPreferences;
  };

  type FoodDonation = {
    donationId : Text;
    hotelId : Principal;
    foodType : FoodType;
    quantityKg : Float;
    hoursSinceCooked : Int;
    storageCondition : StorageCondition;
    pickupDeadline : Time.Time;
    timestamp : Time.Time;
    spoilagePrediction : SpoilagePrediction;
    matchedNGOs : [Principal];
    status : { #pending; #accepted; #rejected; #pickedUp; #delivered };
    acceptedByNGO : ?Principal;
  };

  type RouteInfo = {
    distanceKm : Float;
    estimatedTimeMins : Int;
    startLat : Float;
    startLong : Float;
    endLat : Float;
    endLong : Float;
  };

  type FeedbackRecord = {
    donationId : Text;
    ngoId : Principal;
    rating : Nat;
    comment : Text;
    timestamp : Time.Time;
  };

  type MatchingCriteria = {
    distanceKm : Float;
    capacityMatch : Bool;
    foodTypeMatch : Bool;
    urgencyScore : Int;
    ngoId : Principal;
  };

  type DeliveryStatus = {
    #pending;
    #inTransit;
    #delivered;
    #assigned;
  };

  type Assignment = {
    donationId : Text;
    ngoId : Principal;
    status : DeliveryStatus;
    assignedAt : Time.Time;
    updatedBy : Principal;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let hotels = Map.empty<Principal, HotelProfile>();
  let ngos = Map.empty<Principal, NGOProfile>();
  let donations = Map.empty<Text, FoodDonation>();
  let feedbacks = Map.empty<Text, FeedbackRecord>();
  let assignments = Map.empty<Text, Assignment>();

  var pendingDonations : [Text] = [];

  // Helper function to check if user has specific app role
  private func hasAppRole(caller : Principal, requiredRole : AppUserRole) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.role == requiredRole };
    };
  };

  // Helper function to check if user is admin (both access control system AND app role)
  private func isAppAdmin(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller) or hasAppRole(caller, #admin);
  };

  // User Profile Management (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile or must be admin");
    };
    if (caller == user and not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Hotel Registration and Management
  public shared ({ caller }) func registerHotel(profile : HotelProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can register hotels");
    };
    if (not hasAppRole(caller, #hotel)) {
      Runtime.trap("Unauthorized: User must have hotel role to register hotel profile");
    };
    hotels.add(caller, profile);
  };

  public query ({ caller }) func getHotelProfile(hotelId : Principal) : async ?HotelProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view hotel profiles");
    };
    hotels.get(hotelId);
  };

  // NGO Registration and Management
  public shared ({ caller }) func registerNGO(profile : NGOProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can register NGOs");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: User must have NGO role to register NGO profile");
    };
    ngos.add(caller, profile);
  };

  public query ({ caller }) func getNGOProfile(ngoId : Principal) : async ?NGOProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view NGO profiles");
    };
    ngos.get(ngoId);
  };

  // Food Donation Processing
  public shared ({ caller }) func submitFoodDonation(
    foodType : FoodType,
    quantityKg : Float,
    hoursSinceCooked : Int,
    storageCondition : StorageCondition,
    pickupDeadline : Time.Time
  ) : async {
    donationId : Text;
    spoilageStatus : SpoilagePrediction;
    matchedNGOs : [Principal];
  } {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit donations");
    };
    if (not hasAppRole(caller, #hotel)) {
      Runtime.trap("Unauthorized: Only hotels can submit food donations");
    };

    let donationId = "donation-" # Time.now().toText();

    let spoilagePrediction : SpoilagePrediction = predictSpoilage(
      hoursSinceCooked,
      storageCondition,
      foodType
    );

    let newDonation : FoodDonation = {
      donationId = donationId;
      hotelId = caller;
      foodType = foodType;
      quantityKg = quantityKg;
      hoursSinceCooked = hoursSinceCooked;
      storageCondition = storageCondition;
      pickupDeadline = pickupDeadline;
      timestamp = Time.now();
      spoilagePrediction = spoilagePrediction;
      matchedNGOs = [];
      status = #pending;
      acceptedByNGO = null;
    };

    let matchedNGOsArray = if (spoilagePrediction.safetyStatus == #safe) {
      findMatchingNGOs(newDonation);
    } else {
      [];
    };

    let updatedDonation : FoodDonation = {
      newDonation with matchedNGOs = matchedNGOsArray
    };

    donations.add(donationId, updatedDonation);

    if (spoilagePrediction.safetyStatus == #safe and matchedNGOsArray.size() > 0) {
      pendingDonations := pendingDonations.concat([donationId]);
    };

    {
      donationId;
      spoilageStatus = spoilagePrediction;
      matchedNGOs = matchedNGOsArray;
    };
  };

  // Spoilage Prediction
  private func predictSpoilage(
    hoursSinceCooked : Int,
    storageCondition : StorageCondition,
    foodType : FoodType
  ) : SpoilagePrediction {
    let baseHours : Int = switch (storageCondition) {
      case (#refrigerated) { 48 };
      case (#roomTemperature) { 6 };
      case (#hot) { 4 };
    };

    let remainingHours = baseHours - hoursSinceCooked;
    let isSafe = remainingHours > 2;

    {
      safetyStatus = if (isSafe) { #safe } else { #unsafe };
      remainingSafeHours = Int.max(0, remainingHours);
      predictedAt = Time.now();
    };
  };

  // Matching Algorithm
  private func findMatchingNGOs(donation : FoodDonation) : [Principal] {
    var criteriaList : [MatchingCriteria] = [];

    for ((ngoId, ngoProfile) in ngos.entries()) {
      let hotelCoords = getHotelCoords(donation.hotelId);
      let ngoCoords = getNGOCoords(ngoId);
      let distance = calculateDistance(hotelCoords, ngoCoords);
      let capacityMatch = donation.quantityKg <= ngoProfile.preferences.capacityKgPerDay;
      let foodTypeMatch = ngoProfile.preferences.foodTypes.find(
        func(ft) { ft == donation.foodType }
      ) != null;
      let urgencyScore = Int.abs(donation.hoursSinceCooked - 12);

      criteriaList := criteriaList.concat([{
        distanceKm = distance;
        capacityMatch;
        foodTypeMatch;
        urgencyScore;
        ngoId;
      }]);
    };

    let filtered = criteriaList.filter(
      func(c) { c.distanceKm <= 30.0 and c.capacityMatch and c.foodTypeMatch }
    );

    filtered.map(func(c) { c.ngoId });
  };

  // NGO Donation Requests - Only show donations matched to the calling NGO
  public query ({ caller }) func getNGODonationRequests() : async [FoodDonation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donation requests");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can view donation requests");
    };

    let allDonations = donations.values().toArray();
    allDonations.filter<FoodDonation>(
      func(d) {
        d.status == #pending and d.matchedNGOs.find(
          func(ngo) { ngo == caller }
        ) != null
      }
    );
  };

  // Accept Donation - Only matched NGOs can accept
  public shared ({ caller }) func acceptDonation(donationId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can accept donations");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can accept donations");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        let isMatched = donation.matchedNGOs.find(
          func(ngo) { ngo == caller }
        ) != null;
        if (not isMatched) {
          Runtime.trap("Unauthorized: This donation is not matched to your NGO");
        };
        if (donation.status != #pending) {
          Runtime.trap("Donation is not in pending status");
        };

        let updatedDonation = {
          donation with
          status = #accepted;
          acceptedByNGO = ?caller;
        };
        donations.add(donationId, updatedDonation);

        // Create assignment record for the accepting NGO
        let assignment : Assignment = {
          donationId = donationId;
          ngoId = caller;
          status = #assigned;
          assignedAt = Time.now();
          updatedBy = caller;
        };
        assignments.add(donationId, assignment);

        pendingDonations := pendingDonations.filter(
          func(id) { id != donationId }
        );
      };
    };
  };

  // Reject Donation - Only matched NGOs can reject
  public shared ({ caller }) func rejectDonation(donationId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can reject donations");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can reject donations");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        let isMatched = donation.matchedNGOs.find(
          func(ngo) { ngo == caller }
        ) != null;
        if (not isMatched) {
          Runtime.trap("Unauthorized: This donation is not matched to your NGO");
        };
        if (donation.status != #pending) {
          Runtime.trap("Donation is not in pending status");
        };

        let updatedDonation = {
          donation with status = #rejected
        };
        donations.add(donationId, updatedDonation);

        pendingDonations := pendingDonations.filter(
          func(id) { id != donationId }
        );
      };
    };
  };

  // Mark In Transit - Only the NGO that accepted the donation can mark it as in transit
  public shared ({ caller }) func markInTransit(donationId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can mark donations as in transit");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can mark donations as in transit");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        switch (donation.acceptedByNGO) {
          case (null) {
            Runtime.trap("No NGO has accepted this donation");
          };
          case (?acceptingNGO) {
            if (acceptingNGO != caller) {
              Runtime.trap("Unauthorized: Only the NGO that accepted this donation can mark it as in transit");
            };

            if (donation.status != #accepted) {
              Runtime.trap("Donation must be in accepted status");
            };

            let updatedDonation = {
              donation with status = #pickedUp
            };
            donations.add(donationId, updatedDonation);

            switch (assignments.get(donationId)) {
              case (null) {
                let assignment : Assignment = {
                  donationId = donationId;
                  ngoId = caller;
                  status = #inTransit;
                  assignedAt = Time.now();
                  updatedBy = caller;
                };
                assignments.add(donationId, assignment);
              };
              case (?assignment) {
                let updatedAssignment = {
                  assignment with
                  status = #inTransit;
                  updatedBy = caller;
                };
                assignments.add(donationId, updatedAssignment);
              };
            };
          };
        };
      };
    };
  };

  // Mark Delivered - Only the NGO that accepted the donation can mark it as delivered
  public shared ({ caller }) func markDonationDelivered(donationId : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can mark donations as delivered");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can mark donations as delivered");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        switch (donation.acceptedByNGO) {
          case (null) {
            Runtime.trap("No NGO has accepted this donation");
          };
          case (?acceptingNGO) {
            if (acceptingNGO != caller) {
              Runtime.trap("Unauthorized: Only the NGO that accepted this donation can mark it as delivered");
            };

            if (donation.status != #pickedUp) {
              Runtime.trap("Donation must be in picked up status");
            };

            let updatedDonation = {
              donation with status = #delivered
            };
            donations.add(donationId, updatedDonation);

            switch (assignments.get(donationId)) {
              case (null) {
                let assignment : Assignment = {
                  donationId = donationId;
                  ngoId = caller;
                  status = #delivered;
                  assignedAt = Time.now();
                  updatedBy = caller;
                };
                assignments.add(donationId, assignment);
              };
              case (?assignment) {
                let updatedAssignment = {
                  assignment with
                  status = #delivered;
                  updatedBy = caller;
                };
                assignments.add(donationId, updatedAssignment);
              };
            };
          };
        };
      };
    };
  };

  // Submit Feedback - Only NGO that accepted the donation can submit feedback
  public shared ({ caller }) func submitFeedback(
    donationId : Text,
    rating : Nat,
    comment : Text
  ) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit feedback");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can submit feedback");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        switch (donation.acceptedByNGO) {
          case (null) {
            Runtime.trap("Donation was not accepted by any NGO");
          };
          case (?ngo) {
            if (ngo != caller) {
              Runtime.trap("Unauthorized: Only the NGO that accepted this donation can submit feedback");
            };

            if (donation.status != #delivered) {
              Runtime.trap("Feedback can only be submitted for delivered donations");
            };

            let feedback : FeedbackRecord = {
              donationId;
              ngoId = caller;
              rating;
              comment;
              timestamp = Time.now();
            };
            feedbacks.add(donationId, feedback);
          };
        };
      };
    };
  };

  // Query Donations - Hotels can only see their own donations
  public query ({ caller }) func getHotelDonations() : async [FoodDonation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donations");
    };
    if (not hasAppRole(caller, #hotel)) {
      Runtime.trap("Unauthorized: Only hotels can view their donations");
    };

    let allDonations = donations.values().toArray();
    allDonations.filter<FoodDonation>(func(d) { d.hotelId == caller });
  };

  // Get Donation Details - Restricted access
  public query ({ caller }) func getDonation(donationId : Text) : async ?FoodDonation {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donation details");
    };

    switch (donations.get(donationId)) {
      case (null) { null };
      case (?donation) {
        let isHotel = donation.hotelId == caller;
        let isMatchedNGO = donation.matchedNGOs.find(
          func(ngo) { ngo == caller }
        ) != null;
        let isAcceptingNGO = switch (donation.acceptedByNGO) {
          case (null) { false };
          case (?ngo) { ngo == caller };
        };
        let adminAccess = isAppAdmin(caller);

        if (isHotel or isMatchedNGO or isAcceptingNGO or adminAccess) {
          ?donation;
        } else {
          Runtime.trap("Unauthorized: You don't have access to this donation");
        };
      };
    };
  };

  // Get Feedback - Only hotel that created donation or NGO that submitted can view
  public query ({ caller }) func getFeedback(donationId : Text) : async ?FeedbackRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view feedback");
    };

    switch (feedbacks.get(donationId)) {
      case (null) { null };
      case (?feedback) {
        switch (donations.get(donationId)) {
          case (null) { null };
          case (?donation) {
            let isHotel = donation.hotelId == caller;
            let isNGO = feedback.ngoId == caller;
            let adminAccess = isAppAdmin(caller);

            if (isHotel or isNGO or adminAccess) {
              ?feedback;
            } else {
              Runtime.trap("Unauthorized: You don't have access to this feedback");
            };
          };
        };
      };
    };
  };

  // Calculate Route - Only for the accepting NGO or admins
  public query ({ caller }) func calculateRoute(donationId : Text) : async ?RouteInfo {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can calculate routes");
    };

    switch (donations.get(donationId)) {
      case (null) { null };
      case (?donation) {
        let isAcceptingNGO = switch (donation.acceptedByNGO) {
          case (null) { false };
          case (?ngo) { ngo == caller };
        };
        let adminAccess = isAppAdmin(caller);

        if (not (isAcceptingNGO or adminAccess)) {
          Runtime.trap("Unauthorized: Only the accepting NGO or admin can calculate route");
        };

        let hotelCoords = getHotelCoords(donation.hotelId);
        switch (donation.acceptedByNGO) {
          case (null) { null };
          case (?ngoId) {
            let ngoCoords = getNGOCoords(ngoId);
            let distance = calculateDistance(hotelCoords, ngoCoords);
            ?{
              distanceKm = distance;
              estimatedTimeMins = Int.abs((distance * 3.0).toInt());
              startLat = hotelCoords.0;
              startLong = hotelCoords.1;
              endLat = ngoCoords.0;
              endLong = ngoCoords.1;
            };
          };
        };
      };
    };
  };

  // ADMIN FUNCTION TO UPDATE DELIVERY STATUS
  public shared ({ caller }) func updateDeliveryStatus(
    donationId : Text,
    newStatus : DeliveryStatus
  ) : async () {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can update delivery status");
    };

    switch (donations.get(donationId)) {
      case (null) {
        Runtime.trap("Donation not found");
      };
      case (?donation) {
        let updatedDonation = switch (newStatus) {
          case (#pending) {
            Runtime.trap("Cannot revert to pending status");
          };
          case (#assigned) {
            Runtime.trap("Cannot directly update to assigned status via this function");
          };
          case (#inTransit) {
            if (donation.status != #accepted) {
              Runtime.trap("Can only mark as in transit if status is accepted");
            };
            { donation with status = #pickedUp };
          };
          case (#delivered) {
            if (donation.status != #pickedUp) {
              Runtime.trap("Can only mark as delivered if status is picked up");
            };
            { donation with status = #delivered };
          };
        };

        donations.add(donationId, updatedDonation);

        switch (assignments.get(donationId)) {
          case (null) {
            switch (donation.acceptedByNGO) {
              case (null) { () };
              case (?ngoId) {
                let assignment : Assignment = {
                  donationId = donationId;
                  ngoId = ngoId;
                  status = newStatus;
                  assignedAt = Time.now();
                  updatedBy = caller;
                };
                assignments.add(donationId, assignment);
              };
            };
          };
          case (?assignment) {
            let updatedAssignment = {
              assignment with
              status = newStatus;
              updatedBy = caller;
            };
            assignments.add(donationId, updatedAssignment);
          };
        };
      };
    };
  };

  // ADMIN FUNCTION TO VIEW ALL DONATIONS
  public query ({ caller }) func getAllDonations() : async [FoodDonation] {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can view all donations");
    };
    donations.values().toArray();
  };

  // ADMIN FUNCTION TO VIEW ALL ASSIGNMENTS
  public query ({ caller }) func getAllAssignments() : async [Assignment] {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can view all assignments");
    };
    assignments.values().toArray();
  };

  // Helper Methods
  private func getHotelCoords(hotelId : Principal) : (Float, Float) {
    switch (hotels.get(hotelId)) {
      case (null) { (0.0, 0.0) };
      case (?profile) { (profile.latitude, profile.longitude) };
    };
  };

  private func getNGOCoords(ngoId : Principal) : (Float, Float) {
    switch (ngos.get(ngoId)) {
      case (null) { (0.0, 0.0) };
      case (?profile) { (profile.latitude, profile.longitude) };
    };
  };

  private func calculateDistance(start : (Float, Float), end : (Float, Float)) : Float {
    let (lat1, lon1) = start;
    let (lat2, lon2) = end;
    let deltaLat = lat2 - lat1;
    let deltaLon = lon2 - lon1;
    Float.sqrt(deltaLat * deltaLat + deltaLon * deltaLon) * 111.0;
  };
};

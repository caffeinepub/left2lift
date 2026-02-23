import Array "mo:core/Array";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import List "mo:core/List";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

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
    #volunteer;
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

  type DeliveryVolunteerProfile = {
    name : Text;
    contact : Text;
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
    matchedNGO : ?Principal;
    assignedVolunteer : ?Principal;
    status : { #pending; #accepted; #rejected; #pickedUp; #delivered };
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

  let userProfiles = Map.empty<Principal, UserProfile>();
  let hotels = Map.empty<Principal, HotelProfile>();
  let ngos = Map.empty<Principal, NGOProfile>();
  let volunteers = Map.empty<Principal, DeliveryVolunteerProfile>();
  let donations = Map.empty<Text, FoodDonation>();
  let feedbacks = Map.empty<Text, FeedbackRecord>();

  // Helper function to check if user has specific app role
  private func hasAppRole(caller : Principal, requiredRole : AppUserRole) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) { profile.role == requiredRole };
    };
  };

  // Helper function to check if user is admin
  private func isAppAdmin(caller : Principal) : Bool {
    hasAppRole(caller, #admin) or AccessControl.isAdmin(accessControlState, caller);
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

  // Volunteer Registration and Management
  public shared ({ caller }) func registerVolunteer(profile : DeliveryVolunteerProfile) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can register volunteers");
    };
    if (not hasAppRole(caller, #volunteer)) {
      Runtime.trap("Unauthorized: User must have volunteer role to register volunteer profile");
    };
    volunteers.add(caller, profile);
  };

  public query ({ caller }) func getVolunteerProfile(volunteerId : Principal) : async ?DeliveryVolunteerProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view volunteer profiles");
    };
    volunteers.get(volunteerId);
  };

  // Food Donation Management
  public shared ({ caller }) func submitFoodDonation(donation : FoodDonation) : async Text {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit donations");
    };
    if (not hasAppRole(caller, #hotel)) {
      Runtime.trap("Unauthorized: Only hotels can submit food donations");
    };
    if (donation.hotelId != caller) {
      Runtime.trap("Unauthorized: Cannot submit donation on behalf of another hotel");
    };
    donations.add(donation.donationId, donation);
    donation.donationId;
  };

  public query ({ caller }) func getDonation(donationId : Text) : async FoodDonation {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donations");
    };
    switch (donations.get(donationId)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?donation) {
        // Only allow access to: hotel owner, matched NGO, assigned volunteer, or admin
        let isAuthorized = donation.hotelId == caller or
                          (switch (donation.matchedNGO) { case (?ngo) { ngo == caller }; case (null) { false } }) or
                          (switch (donation.assignedVolunteer) { case (?vol) { vol == caller }; case (null) { false } }) or
                          isAppAdmin(caller);
        if (not isAuthorized) {
          Runtime.trap("Unauthorized: Can only view donations you're involved in");
        };
        donation;
      };
    };
  };

  public query ({ caller }) func getHotelDonations(hotelId : Principal) : async [FoodDonation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donations");
    };
    if (caller != hotelId and not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own hotel donations or must be admin");
    };
    let allDonations = donations.values().toArray();
    allDonations.filter<FoodDonation>(func(d) { d.hotelId == hotelId });
  };

  public query ({ caller }) func getNGODonations(ngoId : Principal) : async [FoodDonation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view donations");
    };
    if (caller != ngoId and not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own NGO donations or must be admin");
    };
    let allDonations = donations.values().toArray();
    allDonations.filter<FoodDonation>(func(d) {
      switch (d.matchedNGO) {
        case (?ngo) { ngo == ngoId };
        case (null) { false };
      };
    });
  };

  public query ({ caller }) func getVolunteerDeliveries(volunteerId : Principal) : async [FoodDonation] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view deliveries");
    };
    if (caller != volunteerId and not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own deliveries or must be admin");
    };
    let allDonations = donations.values().toArray();
    allDonations.filter<FoodDonation>(func(d) {
      switch (d.assignedVolunteer) {
        case (?vol) { vol == volunteerId };
        case (null) { false };
      };
    });
  };

  public shared ({ caller }) func updateDonationStatus(donationId : Text, newStatus : { #pending; #accepted; #rejected; #pickedUp; #delivered }) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can update donation status");
    };
    switch (donations.get(donationId)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?donation) {
        // Authorization based on status transition
        let isAuthorized = switch (newStatus) {
          case (#accepted or #rejected) {
            // Only matched NGO can accept/reject
            switch (donation.matchedNGO) {
              case (?ngo) { ngo == caller and hasAppRole(caller, #ngo) };
              case (null) { false };
            };
          };
          case (#pickedUp or #delivered) {
            // Only assigned volunteer can mark as picked up or delivered
            switch (donation.assignedVolunteer) {
              case (?vol) { vol == caller and hasAppRole(caller, #volunteer) };
              case (null) { false };
            };
          };
          case (#pending) {
            // Only admin can reset to pending
            isAppAdmin(caller);
          };
        };

        if (not isAuthorized) {
          Runtime.trap("Unauthorized: Cannot update donation status");
        };

        let updatedDonation : FoodDonation = {
          donation with status = newStatus;
        };
        donations.add(donationId, updatedDonation);
      };
    };
  };

  public shared ({ caller }) func assignVolunteerToDonation(donationId : Text, volunteerId : Principal) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can assign volunteers");
    };
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can assign volunteers to donations");
    };
    switch (donations.get(donationId)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?donation) {
        let updatedDonation : FoodDonation = {
          donation with assignedVolunteer = ?volunteerId;
        };
        donations.add(donationId, updatedDonation);
      };
    };
  };

  // Feedback System
  public shared ({ caller }) func submitFeedback(donationId : Text, rating : Nat, comment : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can submit feedback");
    };
    if (not hasAppRole(caller, #ngo)) {
      Runtime.trap("Unauthorized: Only NGOs can submit feedback");
    };
    switch (donations.get(donationId)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?donation) {
        // Verify caller is the matched NGO
        switch (donation.matchedNGO) {
          case (?ngo) {
            if (ngo != caller) {
              Runtime.trap("Unauthorized: Can only provide feedback for your own donations");
            };
          };
          case (null) {
            Runtime.trap("No NGO matched to this donation");
          };
        };
        // Verify donation is completed
        if (donation.status != #delivered) {
          Runtime.trap("Cannot submit feedback for incomplete donation");
        };
        let feedback : FeedbackRecord = {
          donationId = donationId;
          ngoId = caller;
          rating = rating;
          comment = comment;
          timestamp = Time.now();
        };
        feedbacks.add(donationId, feedback);
      };
    };
  };

  public query ({ caller }) func getFeedback(donationId : Text) : async ?FeedbackRecord {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view feedback");
    };
    switch (donations.get(donationId)) {
      case (null) { Runtime.trap("Donation not found") };
      case (?donation) {
        // Only hotel owner, matched NGO, or admin can view feedback
        let isAuthorized = donation.hotelId == caller or
                          (switch (donation.matchedNGO) { case (?ngo) { ngo == caller }; case (null) { false } }) or
                          isAppAdmin(caller);
        if (not isAuthorized) {
          Runtime.trap("Unauthorized: Can only view feedback for your donations");
        };
        feedbacks.get(donationId);
      };
    };
  };

  public query ({ caller }) func getHotelFeedbacks(hotelId : Principal) : async [FeedbackRecord] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only users can view feedbacks");
    };
    if (caller != hotelId and not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Can only view your own hotel feedbacks or must be admin");
    };
    let hotelDonations = donations.values().toArray();
    let hotelDonationIds = hotelDonations.filter(func(d) { d.hotelId == hotelId });
    let allFeedbacks = feedbacks.values().toArray();
    allFeedbacks.filter<FeedbackRecord>(func(f) {
      hotelDonationIds.find<FoodDonation>(func(d) { d.donationId == f.donationId }) != null;
    });
  };

  // Admin Functions
  public query ({ caller }) func getAllUsers() : async [(Principal, UserProfile)] {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can view all users");
    };
    userProfiles.entries().toArray();
  };

  public query ({ caller }) func getAllDonations() : async [FoodDonation] {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can view all donations");
    };
    donations.values().toArray();
  };

  public shared ({ caller }) func deactivateUser(userId : Principal) : async () {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can deactivate users");
    };
    // Remove user from all maps
    userProfiles.remove(userId);
    hotels.remove(userId);
    ngos.remove(userId);
    volunteers.remove(userId);
  };

  public query ({ caller }) func getSystemStats() : async {
    totalUsers : Nat;
    totalHotels : Nat;
    totalNGOs : Nat;
    totalVolunteers : Nat;
    totalDonations : Nat;
    totalDelivered : Nat;
  } {
    if (not isAppAdmin(caller)) {
      Runtime.trap("Unauthorized: Only admins can view system statistics");
    };
    let allDonations = donations.values().toArray();
    let deliveredCount = allDonations.filter(func(d) { d.status == #delivered }).size();
    {
      totalUsers = userProfiles.size();
      totalHotels = hotels.size();
      totalNGOs = ngos.size();
      totalVolunteers = volunteers.size();
      totalDonations = donations.size();
      totalDelivered = deliveredCount;
    };
  };
};

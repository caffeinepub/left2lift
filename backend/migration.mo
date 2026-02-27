import Map "mo:core/Map";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Float "mo:core/Float";
import Int "mo:core/Int";

module {
  // Old Types (copied from previous version)
  type OldFoodType = {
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

  type OldStorageCondition = {
    #refrigerated;
    #roomTemperature;
    #hot;
  };

  type OldSpoilagePrediction = {
    safetyStatus : { #safe; #unsafe };
    remainingSafeHours : Int;
    predictedAt : Time.Time;
  };

  type OldAppUserRole = {
    #hotel;
    #ngo;
    #volunteer;
    #admin;
  };

  type OldUserProfile = {
    name : Text;
    role : OldAppUserRole;
    contact : Text;
  };

  type OldHotelProfile = {
    name : Text;
    address : Text;
    latitude : Float;
    longitude : Float;
    contact : Text;
  };

  type OldNGOPreferences = {
    foodTypes : [OldFoodType];
    capacityKgPerDay : Float;
  };

  type OldNGOProfile = {
    name : Text;
    address : Text;
    latitude : Float;
    longitude : Float;
    contact : Text;
    preferences : OldNGOPreferences;
  };

  type OldDeliveryVolunteerProfile = {
    name : Text;
    contact : Text;
  };

  type OldFoodDonation = {
    donationId : Text;
    hotelId : Principal;
    foodType : OldFoodType;
    quantityKg : Float;
    hoursSinceCooked : Int;
    storageCondition : OldStorageCondition;
    pickupDeadline : Time.Time;
    timestamp : Time.Time;
    spoilagePrediction : OldSpoilagePrediction;
    matchedNGOs : [Principal];
    assignedVolunteer : ?Principal;
    status : { #pending; #accepted; #rejected; #pickedUp; #delivered };
    acceptedByNGO : ?Principal;
  };

  type OldFeedbackRecord = {
    donationId : Text;
    ngoId : Principal;
    rating : Nat;
    comment : Text;
    timestamp : Time.Time;
  };

  type OldDeliveryStatus = {
    #pending;
    #inTransit;
    #delivered;
    #assigned;
  };

  type OldAssignment = {
    donationId : Text;
    volunteerId : Principal;
    status : OldDeliveryStatus;
    assignedAt : Time.Time;
    updatedBy : Principal;
  };

  // Old Actor State
  type OldActor = {
    userProfiles : Map.Map<Principal, OldUserProfile>;
    hotels : Map.Map<Principal, OldHotelProfile>;
    ngos : Map.Map<Principal, OldNGOProfile>;
    volunteers : Map.Map<Principal, OldDeliveryVolunteerProfile>;
    donations : Map.Map<Text, OldFoodDonation>;
    feedbacks : Map.Map<Text, OldFeedbackRecord>;
    assignments : Map.Map<Text, OldAssignment>;
    pendingDonations : [Text];
  };

  // New Types (without volunteer role/data)
  type NewFoodType = OldFoodType;

  type NewStorageCondition = OldStorageCondition;

  type NewSpoilagePrediction = OldSpoilagePrediction;

  type NewAppUserRole = {
    #hotel;
    #ngo;
    #admin;
  };

  type NewUserProfile = {
    name : Text;
    role : NewAppUserRole;
    contact : Text;
  };

  type NewHotelProfile = OldHotelProfile;

  type NewNGOPreferences = OldNGOPreferences;

  type NewNGOProfile = OldNGOProfile;

  type NewFoodDonation = {
    donationId : Text;
    hotelId : Principal;
    foodType : NewFoodType;
    quantityKg : Float;
    hoursSinceCooked : Int;
    storageCondition : NewStorageCondition;
    pickupDeadline : Time.Time;
    timestamp : Time.Time;
    spoilagePrediction : NewSpoilagePrediction;
    matchedNGOs : [Principal];
    status : { #pending; #accepted; #rejected; #pickedUp; #delivered };
    acceptedByNGO : ?Principal;
  };

  type NewFeedbackRecord = OldFeedbackRecord;

  type NewDeliveryStatus = OldDeliveryStatus;

  type NewAssignment = {
    donationId : Text;
    ngoId : Principal;
    status : NewDeliveryStatus;
    assignedAt : Time.Time;
    updatedBy : Principal;
  };

  // New Actor State
  type NewActor = {
    userProfiles : Map.Map<Principal, NewUserProfile>;
    hotels : Map.Map<Principal, NewHotelProfile>;
    ngos : Map.Map<Principal, NewNGOProfile>;
    donations : Map.Map<Text, NewFoodDonation>;
    feedbacks : Map.Map<Text, NewFeedbackRecord>;
    assignments : Map.Map<Text, NewAssignment>;
    pendingDonations : [Text];
  };

  // Migration Function
  public func run(old : OldActor) : NewActor {
    // Migrate user profiles: map volunteer role to ngo role
    let newUserProfiles = old.userProfiles.map<Principal, OldUserProfile, NewUserProfile>(
      func(_principal, oldUserProfile) {
        {
          name = oldUserProfile.name;
          contact = oldUserProfile.contact;
          role = switch (oldUserProfile.role) {
            case (#hotel) { #hotel };
            case (#ngo) { #ngo };
            case (#admin) { #admin };
            case (#volunteer) { #ngo };
          };
        };
      }
    );

    // Migrate donations: strip assignedVolunteer field
    let newDonations = old.donations.map<Text, OldFoodDonation, NewFoodDonation>(
      func(_id, oldDonation) {
        {
          donationId = oldDonation.donationId;
          hotelId = oldDonation.hotelId;
          foodType = oldDonation.foodType;
          quantityKg = oldDonation.quantityKg;
          hoursSinceCooked = oldDonation.hoursSinceCooked;
          storageCondition = oldDonation.storageCondition;
          pickupDeadline = oldDonation.pickupDeadline;
          timestamp = oldDonation.timestamp;
          spoilagePrediction = oldDonation.spoilagePrediction;
          matchedNGOs = oldDonation.matchedNGOs;
          status = oldDonation.status;
          acceptedByNGO = oldDonation.acceptedByNGO;
        };
      }
    );

    // Migrate assignments: replace volunteerId with ngoId using acceptedByNGO from donations
    let newAssignments = old.assignments.map<Text, OldAssignment, NewAssignment>(
      func(donationId, oldAssignment) {
        // Try to find the accepting NGO from the donation record
        let ngoId = switch (old.donations.get(donationId)) {
          case (null) { oldAssignment.volunteerId };
          case (?donation) {
            switch (donation.acceptedByNGO) {
              case (null) { oldAssignment.volunteerId };
              case (?ngo) { ngo };
            };
          };
        };
        {
          donationId = oldAssignment.donationId;
          ngoId = ngoId;
          status = oldAssignment.status;
          assignedAt = oldAssignment.assignedAt;
          updatedBy = oldAssignment.updatedBy;
        };
      }
    );

    {
      userProfiles = newUserProfiles;
      hotels = old.hotels;
      ngos = old.ngos;
      donations = newDonations;
      feedbacks = old.feedbacks;
      assignments = newAssignments;
      pendingDonations = old.pendingDonations;
    };
  };
};

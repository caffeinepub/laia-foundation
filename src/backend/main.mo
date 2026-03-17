import Map "mo:core/Map";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type SubjectScores = {
    math : Nat;
    science : Nat;
    english : Nat;
    socialStudies : Nat;
  };

  type UserProfile = {
    name : Text;
    email : Text;
    role : AccessControl.UserRole;
    standard : Text;
    scores : SubjectScores;
  };

  type Message = {
    senderId : Principal;
    receiverId : Principal;
    text : Text;
    timestamp : Time.Time;
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let userProfiles = Map.empty<Principal, UserProfile>();
  let messages = List.empty<Message>();

  // Required: Get caller's own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  // Required: Save caller's own profile
  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Required: Get another user's profile (admin only or own profile)
  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  // Anyone can list all student profiles
  public query ({ caller }) func getAllStudentProfiles() : async [UserProfile] {
    let filtered = userProfiles.values().toArray();
    filtered
      .filter(
        func(profile) {
          profile.role == #user;
        }
      );
  };

  // Admin only: Add or update student profile
  public shared ({ caller }) func addOrUpdateStudentProfile(studentId : Principal, student : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add or update students");
    };

    if (student.role != #user) {
      Runtime.trap("Cannot add non-student profiles with this function");
    };

    userProfiles.add(studentId, student);
  };

  // Admin only: Delete student profile
  public shared ({ caller }) func deleteStudentProfile(studentId : Principal) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete students");
    };

    switch (userProfiles.get(studentId)) {
      case (null) { Runtime.trap("Student does not exist") };
      case (?_profile) {
        userProfiles.remove(studentId);
      };
    };
  };

  // Admin only: Update subject scores
  public shared ({ caller }) func updateSubjectScores(studentId : Principal, scores : SubjectScores) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update subject scores");
    };

    switch (userProfiles.get(studentId)) {
      case (null) { Runtime.trap("Student does not exist") };
      case (?profile) {
        if (profile.role != #user) {
          Runtime.trap("Cannot update scores for non-student profiles");
        };
        let updatedProfile = {
          profile with
          scores
        };
        userProfiles.add(studentId, updatedProfile);
      };
    };
  };

  // Users only: Send message
  public shared ({ caller }) func sendMessage(receiverId : Principal, text : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    let message : Message = {
      senderId = caller;
      receiverId;
      text;
      timestamp = Time.now();
    };

    messages.add(message);
  };

  // Users can only get their own messages (sent or received)
  public query ({ caller }) func getMessages() : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    messages.filter(
      func(msg) { 
        msg.receiverId == caller or msg.senderId == caller 
      }
    ).toArray();
  };
};

import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface DeliveryVolunteerProfile {
    contact: string;
    name: string;
}
export interface NGOProfile {
    latitude: number;
    contact: string;
    name: string;
    preferences: NGOPreferences;
    longitude: number;
    address: string;
}
export interface HotelProfile {
    latitude: number;
    contact: string;
    name: string;
    longitude: number;
    address: string;
}
export interface NGOPreferences {
    capacityKgPerDay: number;
    foodTypes: Array<FoodType>;
}
export interface SpoilagePrediction {
    safetyStatus: Variant_safe_unsafe;
    predictedAt: Time;
    remainingSafeHours: bigint;
}
export interface FoodDonation {
    spoilagePrediction: SpoilagePrediction;
    status: Variant_pending_pickedUp_rejected_delivered_accepted;
    donationId: string;
    hotelId: Principal;
    pickupDeadline: Time;
    timestamp: Time;
    storageCondition: StorageCondition;
    assignedVolunteer?: Principal;
    matchedNGO?: Principal;
    hoursSinceCooked: bigint;
    quantityKg: number;
    foodType: FoodType;
}
export interface FeedbackRecord {
    donationId: string;
    comment: string;
    ngoId: Principal;
    timestamp: Time;
    rating: bigint;
}
export interface UserProfile {
    contact: string;
    name: string;
    role: AppUserRole;
}
export enum AppUserRole {
    ngo = "ngo",
    admin = "admin",
    hotel = "hotel",
    volunteer = "volunteer"
}
export enum FoodType {
    seafood = "seafood",
    desserts = "desserts",
    meat = "meat",
    rice = "rice",
    curry = "curry",
    bread = "bread",
    beverages = "beverages",
    vegetables = "vegetables",
    dairy = "dairy"
}
export enum StorageCondition {
    hot = "hot",
    roomTemperature = "roomTemperature",
    refrigerated = "refrigerated"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_pending_pickedUp_rejected_delivered_accepted {
    pending = "pending",
    pickedUp = "pickedUp",
    rejected = "rejected",
    delivered = "delivered",
    accepted = "accepted"
}
export enum Variant_safe_unsafe {
    safe = "safe",
    unsafe = "unsafe"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignVolunteerToDonation(donationId: string, volunteerId: Principal): Promise<void>;
    deactivateUser(userId: Principal): Promise<void>;
    getAllDonations(): Promise<Array<FoodDonation>>;
    getAllUsers(): Promise<Array<[Principal, UserProfile]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDonation(donationId: string): Promise<FoodDonation>;
    getFeedback(donationId: string): Promise<FeedbackRecord | null>;
    getHotelDonations(hotelId: Principal): Promise<Array<FoodDonation>>;
    getHotelFeedbacks(hotelId: Principal): Promise<Array<FeedbackRecord>>;
    getHotelProfile(hotelId: Principal): Promise<HotelProfile | null>;
    getNGODonations(ngoId: Principal): Promise<Array<FoodDonation>>;
    getNGOProfile(ngoId: Principal): Promise<NGOProfile | null>;
    getSystemStats(): Promise<{
        totalVolunteers: bigint;
        totalNGOs: bigint;
        totalDelivered: bigint;
        totalHotels: bigint;
        totalUsers: bigint;
        totalDonations: bigint;
    }>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getVolunteerDeliveries(volunteerId: Principal): Promise<Array<FoodDonation>>;
    getVolunteerProfile(volunteerId: Principal): Promise<DeliveryVolunteerProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerHotel(profile: HotelProfile): Promise<void>;
    registerNGO(profile: NGOProfile): Promise<void>;
    registerVolunteer(profile: DeliveryVolunteerProfile): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitFeedback(donationId: string, rating: bigint, comment: string): Promise<void>;
    submitFoodDonation(donation: FoodDonation): Promise<string>;
    updateDonationStatus(donationId: string, newStatus: Variant_pending_pickedUp_rejected_delivered_accepted): Promise<void>;
}

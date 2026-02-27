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
export interface NGOProfile {
    latitude: number;
    contact: string;
    name: string;
    preferences: NGOPreferences;
    longitude: number;
    address: string;
}
export interface NGOPreferences {
    capacityKgPerDay: number;
    foodTypes: Array<FoodType>;
}
export interface FoodDonation {
    spoilagePrediction: SpoilagePrediction;
    status: Variant_pending_pickedUp_rejected_delivered_accepted;
    donationId: string;
    hotelId: Principal;
    acceptedByNGO?: Principal;
    pickupDeadline: Time;
    matchedNGOs: Array<Principal>;
    timestamp: Time;
    storageCondition: StorageCondition;
    hoursSinceCooked: bigint;
    quantityKg: number;
    foodType: FoodType;
}
export interface Assignment {
    status: DeliveryStatus;
    donationId: string;
    assignedAt: Time;
    updatedBy: Principal;
    ngoId: Principal;
}
export interface HotelProfile {
    latitude: number;
    contact: string;
    name: string;
    longitude: number;
    address: string;
}
export interface SpoilagePrediction {
    safetyStatus: Variant_safe_unsafe;
    predictedAt: Time;
    remainingSafeHours: bigint;
}
export interface FeedbackRecord {
    donationId: string;
    comment: string;
    ngoId: Principal;
    timestamp: Time;
    rating: bigint;
}
export interface RouteInfo {
    startLong: number;
    endLong: number;
    startLat: number;
    estimatedTimeMins: bigint;
    distanceKm: number;
    endLat: number;
}
export interface UserProfile {
    contact: string;
    name: string;
    role: AppUserRole;
}
export enum AppUserRole {
    ngo = "ngo",
    admin = "admin",
    hotel = "hotel"
}
export enum DeliveryStatus {
    assigned = "assigned",
    pending = "pending",
    inTransit = "inTransit",
    delivered = "delivered"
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
    acceptDonation(donationId: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateRoute(donationId: string): Promise<RouteInfo | null>;
    getAllAssignments(): Promise<Array<Assignment>>;
    getAllDonations(): Promise<Array<FoodDonation>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDonation(donationId: string): Promise<FoodDonation | null>;
    getFeedback(donationId: string): Promise<FeedbackRecord | null>;
    getHotelDonations(): Promise<Array<FoodDonation>>;
    getHotelProfile(hotelId: Principal): Promise<HotelProfile | null>;
    getNGODonationRequests(): Promise<Array<FoodDonation>>;
    getNGOProfile(ngoId: Principal): Promise<NGOProfile | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markDonationDelivered(donationId: string): Promise<void>;
    markInTransit(donationId: string): Promise<void>;
    registerHotel(profile: HotelProfile): Promise<void>;
    registerNGO(profile: NGOProfile): Promise<void>;
    rejectDonation(donationId: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitFeedback(donationId: string, rating: bigint, comment: string): Promise<void>;
    submitFoodDonation(foodType: FoodType, quantityKg: number, hoursSinceCooked: bigint, storageCondition: StorageCondition, pickupDeadline: Time): Promise<{
        spoilageStatus: SpoilagePrediction;
        donationId: string;
        matchedNGOs: Array<Principal>;
    }>;
    updateDeliveryStatus(donationId: string, newStatus: DeliveryStatus): Promise<void>;
}

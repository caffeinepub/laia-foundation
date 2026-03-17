import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Message {
    text: string;
    receiverId: Principal;
    timestamp: Time;
    senderId: Principal;
}
export type Time = bigint;
export interface UserProfile {
    scores: SubjectScores;
    name: string;
    role: UserRole;
    email: string;
    standard: string;
}
export interface SubjectScores {
    socialStudies: bigint;
    math: bigint;
    english: bigint;
    science: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addOrUpdateStudentProfile(studentId: Principal, student: UserProfile): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteStudentProfile(studentId: Principal): Promise<void>;
    getAllStudentProfiles(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMessages(): Promise<Array<Message>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    sendMessage(receiverId: Principal, text: string): Promise<void>;
    updateSubjectScores(studentId: Principal, scores: SubjectScores): Promise<void>;
}

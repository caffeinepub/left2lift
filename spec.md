# Specification

## Summary
**Goal:** Remove the Delivery Volunteer role and all related features from both the backend and frontend, leaving only Hotel, NGO, and Admin roles.

**Planned changes:**
- Remove the `Volunteer` variant from `UserRole` in the backend, along with all volunteer data types, stable variables, and canister methods
- Remove `volunteerId`/`assignedVolunteer` fields from donation records
- Remove the volunteer option from `RoleSelectionModal`, leaving only Hotel/Restaurant, NGO/Trust, and Admin
- Delete `VolunteerPanel.tsx`, `VolunteerSetup.tsx`, `DeliveryTaskCard.tsx`, and `RouteMap.tsx` pages/components
- Remove volunteer routes from `App.tsx` and all volunteer navigation links
- Remove all volunteer-related React Query hooks and mutations from `useQueries.ts`
- Update `AuthenticatedApp` redirect logic to handle only hotel, ngo, and admin roles
- Remove volunteer sections from the Admin Panel user management table and system analytics; keep `DeliveryStatusManager` for admin-driven status updates

**User-visible outcome:** The app functions identically for Hotel, NGO, and Admin users, with no trace of a volunteer role, pages, or options anywhere in the UI or backend.

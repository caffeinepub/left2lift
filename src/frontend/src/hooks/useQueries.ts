import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, HotelProfile, NGOProfile, DeliveryVolunteerProfile, FoodDonation, FeedbackRecord, AppUserRole } from '../backend';
import type { Principal } from '@dfinity/principal';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useRegisterHotel() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: HotelProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerHotel(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotelProfile'] });
    },
  });
}

export function useGetHotelProfile(hotelId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<HotelProfile | null>({
    queryKey: ['hotelProfile', hotelId?.toString()],
    queryFn: async () => {
      if (!actor || !hotelId) return null;
      return actor.getHotelProfile(hotelId);
    },
    enabled: !!actor && !actorFetching && !!hotelId,
  });
}

export function useRegisterNGO() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: NGOProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerNGO(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoProfile'] });
    },
  });
}

export function useGetNGOProfile(ngoId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<NGOProfile | null>({
    queryKey: ['ngoProfile', ngoId?.toString()],
    queryFn: async () => {
      if (!actor || !ngoId) return null;
      return actor.getNGOProfile(ngoId);
    },
    enabled: !!actor && !actorFetching && !!ngoId,
  });
}

export function useRegisterVolunteer() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: DeliveryVolunteerProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerVolunteer(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteerProfile'] });
    },
  });
}

export function useGetVolunteerProfile(volunteerId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DeliveryVolunteerProfile | null>({
    queryKey: ['volunteerProfile', volunteerId?.toString()],
    queryFn: async () => {
      if (!actor || !volunteerId) return null;
      return actor.getVolunteerProfile(volunteerId);
    },
    enabled: !!actor && !actorFetching && !!volunteerId,
  });
}

export function useSubmitFoodDonation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (donation: FoodDonation) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitFoodDonation(donation);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
    },
  });
}

export function useGetDonation(donationId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FoodDonation | null>({
    queryKey: ['donation', donationId],
    queryFn: async () => {
      if (!actor || !donationId) return null;
      return actor.getDonation(donationId);
    },
    enabled: !!actor && !actorFetching && !!donationId,
  });
}

export function useGetHotelDonations(hotelId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['hotelDonations', hotelId?.toString()],
    queryFn: async () => {
      if (!actor || !hotelId) return [];
      return actor.getHotelDonations(hotelId);
    },
    enabled: !!actor && !actorFetching && !!hotelId,
  });
}

export function useGetNGODonations(ngoId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['ngoDonations', ngoId?.toString()],
    queryFn: async () => {
      if (!actor || !ngoId) return [];
      return actor.getNGODonations(ngoId);
    },
    enabled: !!actor && !actorFetching && !!ngoId,
  });
}

export function useGetVolunteerDeliveries(volunteerId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['volunteerDeliveries', volunteerId?.toString()],
    queryFn: async () => {
      if (!actor || !volunteerId) return [];
      return actor.getVolunteerDeliveries(volunteerId);
    },
    enabled: !!actor && !actorFetching && !!volunteerId,
  });
}

export function useUpdateDonationStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ donationId, newStatus }: { donationId: string; newStatus: any }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDonationStatus(donationId, newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonations'] });
      queryClient.invalidateQueries({ queryKey: ['volunteerDeliveries'] });
      queryClient.invalidateQueries({ queryKey: ['donation'] });
    },
  });
}

export function useSubmitFeedback() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ donationId, rating, comment }: { donationId: string; rating: bigint; comment: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitFeedback(donationId, rating, comment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      queryClient.invalidateQueries({ queryKey: ['hotelFeedbacks'] });
    },
  });
}

export function useGetFeedback(donationId: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FeedbackRecord | null>({
    queryKey: ['feedback', donationId],
    queryFn: async () => {
      if (!actor || !donationId) return null;
      return actor.getFeedback(donationId);
    },
    enabled: !!actor && !actorFetching && !!donationId,
  });
}

export function useGetHotelFeedbacks(hotelId: Principal | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FeedbackRecord[]>({
    queryKey: ['hotelFeedbacks', hotelId?.toString()],
    queryFn: async () => {
      if (!actor || !hotelId) return [];
      return actor.getHotelFeedbacks(hotelId);
    },
    enabled: !!actor && !actorFetching && !!hotelId,
  });
}

export function useGetAllUsers() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Array<[Principal, UserProfile]>>({
    queryKey: ['allUsers'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetAllDonations() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['allDonations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDonations();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetSystemStats() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ['systemStats'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSystemStats();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useDeactivateUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: Principal) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deactivateUser(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });
}

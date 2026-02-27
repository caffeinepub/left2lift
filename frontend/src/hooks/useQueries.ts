import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type {
  FoodType,
  StorageCondition,
  UserProfile,
  NGOProfile,
  HotelProfile,
  DeliveryStatus,
  FeedbackRecord,
  FoodDonation,
} from '../backend';
import { Principal } from '@dfinity/principal';

// User Profile Hooks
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

// Hotel Hooks
export function useGetHotelDonations() {
  const { actor, isFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['hotelDonations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHotelDonations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetHotelProfile(hotelId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<HotelProfile | null>({
    queryKey: ['hotelProfile', hotelId],
    queryFn: async () => {
      if (!actor || !hotelId) return null;
      return actor.getHotelProfile(Principal.fromText(hotelId));
    },
    enabled: !!actor && !isFetching && !!hotelId,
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

export function useSubmitFoodDonation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      foodType: FoodType;
      quantityKg: number;
      hoursSinceCooked: bigint;
      storageCondition: StorageCondition;
      pickupDeadline: bigint;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitFoodDonation(
        params.foodType,
        params.quantityKg,
        params.hoursSinceCooked,
        params.storageCondition,
        params.pickupDeadline
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
    },
  });
}

// NGO Hooks
export function useGetNGODonationRequests() {
  const { actor, isFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['ngoDonationRequests'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getNGODonationRequests();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });
}

export function useGetNGOProfile(ngoId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<NGOProfile | null>({
    queryKey: ['ngoProfile', ngoId],
    queryFn: async () => {
      if (!actor || !ngoId) return null;
      return actor.getNGOProfile(Principal.fromText(ngoId));
    },
    enabled: !!actor && !isFetching && !!ngoId,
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

export function useAcceptDonation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (donationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.acceptDonation(donationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
      queryClient.invalidateQueries({ queryKey: ['allDonations'] });
    },
  });
}

export function useRejectDonation() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (donationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.rejectDonation(donationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
      queryClient.invalidateQueries({ queryKey: ['allDonations'] });
    },
  });
}

export function useMarkInTransit() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (donationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markInTransit(donationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
      queryClient.invalidateQueries({ queryKey: ['allDonations'] });
    },
  });
}

export function useMarkDonationDelivered() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (donationId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markDonationDelivered(donationId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
      queryClient.invalidateQueries({ queryKey: ['allDonations'] });
    },
  });
}

export function useSubmitFeedback() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { donationId: string; rating: bigint; comment: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.submitFeedback(params.donationId, params.rating, params.comment);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
    },
  });
}

export function useGetFeedback(donationId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<FeedbackRecord | null>({
    queryKey: ['feedback', donationId],
    queryFn: async () => {
      if (!actor || !donationId) return null;
      return actor.getFeedback(donationId);
    },
    enabled: !!actor && !isFetching && !!donationId,
  });
}

// Admin Hooks
export function useGetAllDonations() {
  const { actor, isFetching } = useActor();

  return useQuery<FoodDonation[]>({
    queryKey: ['allDonations'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDonations();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 15000,
  });
}

export function useGetAllAssignments() {
  const { actor, isFetching } = useActor();

  return useQuery({
    queryKey: ['allAssignments'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAssignments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateDeliveryStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { donationId: string; newStatus: DeliveryStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateDeliveryStatus(params.donationId, params.newStatus);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allDonations'] });
      queryClient.invalidateQueries({ queryKey: ['hotelDonations'] });
      queryClient.invalidateQueries({ queryKey: ['ngoDonationRequests'] });
    },
  });
}

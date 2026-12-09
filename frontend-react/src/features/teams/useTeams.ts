import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../api/keys';
import { teamsApi } from '../../api/teams.api';

export function useTeams(selectedTeamId: string | null) {
  const queryClient = useQueryClient();

  const teamsQuery = useQuery({
    queryKey: queryKeys.teams,
    queryFn: ({ signal }) => teamsApi.list(signal),
  });

  const weekQuery = useQuery({
    queryKey: queryKeys.teamWeek(selectedTeamId ?? ''),
    queryFn: ({ signal }) => teamsApi.getWeek(selectedTeamId ?? '', signal),
    enabled: Boolean(selectedTeamId),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => teamsApi.create({ name }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teams });
    },
  });

  const joinMutation = useMutation({
    mutationFn: (code: string) => teamsApi.join(code),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teams });
    },
  });

  const respondProposalMutation = useMutation({
    mutationFn: ({
      teamId,
      proposalId,
      response,
    }: {
      teamId: string;
      proposalId: string;
      response: 'accept' | 'reject';
    }) => teamsApi.respondToProposal(teamId, proposalId, response),
    onSuccess: async () => {
      if (selectedTeamId) {
        await queryClient.invalidateQueries({ queryKey: queryKeys.teamWeek(selectedTeamId) });
      }
    },
  });

  return {
    teamsQuery,
    weekQuery,
    createMutation,
    joinMutation,
    respondProposalMutation,
  };
}

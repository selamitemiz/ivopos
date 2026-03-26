import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from './useApi';

export function useContent(slug: string) {
  return useQuery({
    queryKey: ['content', slug],
    queryFn: () => api.get(`/content/${slug}`).then((r) => r.data.content),
    staleTime: 0
  });
}

export function useUpdateContent(slug: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: unknown) => api.put(`/content/${slug}`, { content }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['content', slug] })
  });
}

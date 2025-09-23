export async function searchUsers(query) {
  const response = await fetch(`/api/search/users?q=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error('Erreur lors de la recherche');
  return response.json();
}

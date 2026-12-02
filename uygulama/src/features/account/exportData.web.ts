export async function exportAccountData(data: string) {
  const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'the-day-verilerim.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// The same script can have different vowels in different sentences. Key
// recordings by the lesson reading, keeping short vowels and ezafe intact.
export function wordClip(reading) {
  if (!/^[a-zâ'’-]+$/.test(reading)) throw Error("Invalid reading");
  return "terms/" + reading.replaceAll("â", "~a").replace(/['’]/g, "_");
}

const MALE_TOPS = [
  "shortFlat",
  "shortRound",
  "shortCurly",
  "shortWaved",
  "theCaesar",
  "theCaesarAndSidePart",
].join(",");

const FEMALE_TOPS = [
  "bob",
  "bun",
  "curly",
  "curvy",
  "longButNotTooLong",
  "miaWallace",
  "straight01",
  "straight02",
  "straightAndStrand",
].join(",");

const MALE_BACKGROUNDS = "b6e3f4,c0aede,d1d4f9,d1fae5";
const FEMALE_BACKGROUNDS = "ffd5dc,ffdfbf,e9d5ff,d1fae5";

export const getAvatarUrl = (username, gender = "male") => {
  const seed = encodeURIComponent(String(username || "connexta").trim().toLowerCase());
  const normalizedGender = gender === "female" ? "female" : "male";

  if (normalizedGender === "female") {
    return `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&top=${FEMALE_TOPS}&facialHairProbability=0&backgroundColor=${FEMALE_BACKGROUNDS}`;
  }

  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&top=${MALE_TOPS}&facialHairProbability=25&backgroundColor=${MALE_BACKGROUNDS}`;
};

export const normalizeProfilePhoto = (user) => {
  const current = String(user?.profilePhoto || "").trim();
  if (!current || current.includes("api.dicebear.com/11.x/") || current.includes("api.dicebear.com/9.x/adventurer/") || current.includes("api.dicebear.com/9.x/lorelei/")) {
    return getAvatarUrl(user?.username || user?.fullName, user?.gender);
  }
  return current;
};

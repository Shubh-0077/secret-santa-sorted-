import { fetchAuthSession } from "aws-amplify/auth";

const API_URL = import.meta.env.VITE_API_URL;
const USE_MOCK = !API_URL;

export async function apiPost(endpoint, payload) {
  if (USE_MOCK) {
    await new Promise((res) => setTimeout(res, 400));
    console.log(`[MOCK POST ${endpoint}]`, payload);

    if (endpoint === "/groups" && payload.action === "create_group") {
      return {
        message: "Group created",
        group_id: payload.group_id || "XMAS26",
      };
    }
    if (endpoint === "/groups" && payload.action === "join_group") {
      return { message: "Participant saved", group_id: payload.group_id };
    }
    if (endpoint === "/groups" && payload.action === "add_exclusion") {
      return { message: "Exclusion added", exclusions: [payload.pair] };
    }
    if (endpoint === "/draw") {
      return { message: "Secret Santa draw completed!", total_matched: 4 };
    }
    if (endpoint === "/dropout") {
      return {
        message: "Dropout handled cleanly without resetting the group",
        reassigned_santa: "Tina",
        new_receiver: "Sneha",
      };
    }
    return { message: "Success (Mock)" };
  }

  const session = await fetchAuthSession();
  const token = session.tokens?.idToken?.toString();

  const res = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
    body: JSON.stringify(payload),
  });

  return res.json();
}
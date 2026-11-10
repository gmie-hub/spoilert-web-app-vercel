"use client";

import useChatUser from "./useChatUser";
import useMyConversations from "./useMyConversations";

/**
 * How many messages the signed-in user hasn't read yet in their chat with one
 * other person, live. 0 while signed out or before there is a chat.
 */
export default function useUnreadFromUser(otherUserId?: string | number | null) {
  const { me } = useChatUser();
  const { unreadFrom } = useMyConversations(me?.id);

  return otherUserId == null ? 0 : unreadFrom(otherUserId);
}

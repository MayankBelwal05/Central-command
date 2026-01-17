// Cross tab sync for logout from multiple tabs upon logout action

let channel = null;

export const getAuthChannel = () => {
  if (!channel ) {
    channel = new BroadcastChannel("auth-events");
  }
  return channel;
};

export const broadcastLogout = () => {
  const ch = getAuthChannel();
  ch.postMessage({ type: "LOGOUT" });
};

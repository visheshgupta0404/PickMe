export const acceptsRoomSnapshot = (current, next) => !current || current.id !== next.id || (next.revision || 0) >= (current.revision || 0);

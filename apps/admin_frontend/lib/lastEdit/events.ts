// tells the "Last Updated" cells on screen that something was just saved
const listeners = new Set<() => void>();

export const onRecordSaved = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const notifyRecordSaved = () => listeners.forEach((l) => l());

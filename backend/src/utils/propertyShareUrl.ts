const getBackendUrl = (): string => {
  const backendUrl =
    process.env.BACKEND_URL || "http://localhost:5000";

  return backendUrl.replace(/\/$/, "");
};

export const getPropertyShareUrl = (propertyId: number): string => {
  return `${getBackendUrl()}/share/properties/${propertyId}`;
};
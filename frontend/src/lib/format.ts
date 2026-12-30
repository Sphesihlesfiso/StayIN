 export const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "long",

      year: "numeric",
    })
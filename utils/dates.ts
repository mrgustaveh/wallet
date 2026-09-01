import { formatDistanceToNowStrict, format } from "date-fns";
import { enGB } from "date-fns/locale";

export const dateDistance = (prevdatestr: string): string => {
  if (!prevdatestr) return "";
  return formatDistanceToNowStrict(new Date(prevdatestr), {
    addSuffix: true,
    includeSeconds: true,
    locale: enGB,
  });
};

export const formatDateToStr = (
  dateStr: string,
  includeTime?: boolean
): string => {
  if (!dateStr) return "";
  return includeTime
    ? format(new Date(dateStr as string), "eee MMM do y h:mm a")
    : format(new Date(dateStr as string), "eee MMM do y");
};

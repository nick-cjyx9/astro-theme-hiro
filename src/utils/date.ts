import dayjs from "dayjs";
import "dayjs/locale/en";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
dayjs.locale("en-us");

export function formatDate(date: Date | string | undefined): string {
  if (!date) return "";
  return dayjs(date).format("MMM DD, YYYY");
}

export function formatRelativeTime(date: Date | string | undefined): string {
  // ! Should not be called in building process!!!
  if (!date) return "";
  return dayjs(date).fromNow();
}

export function formatISODate(date: Date | string | undefined): string {
  if (!date) return "";
  return dayjs(date).toISOString();
}

// TODO: remove dayjs when https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal is ready

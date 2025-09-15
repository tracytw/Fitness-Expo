import { useStopwatch } from "react-timer-hook";

const { minutes, seconds } = useStopwatch();

export const durationTimer = () => `${minutes}:${seconds}`;

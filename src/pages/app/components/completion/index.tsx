import { useCompletion } from "@/hooks";
import { Input } from "./Input";

export const Completion = ({ isHidden }: { isHidden: boolean }) => {
  const completion = useCompletion();

  return <Input {...completion} isHidden={isHidden} />;
};

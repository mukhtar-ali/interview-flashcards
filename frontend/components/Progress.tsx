interface ProgressProps {
  current: number;
  total: number;
}

export const Progress = ({ current, total }: ProgressProps) => {
  return (
    <div className="mt-4 text-center text-sm font-medium text-slate-300">
      Question {current} of {total}
    </div>
  );
};

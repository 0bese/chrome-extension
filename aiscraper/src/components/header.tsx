interface HeaderProps {
  title: string;
  icon: React.ReactNode;
}

export function Header({ title, icon }: HeaderProps) {
  return (
    <header className="flex items-center justify-between p-4 border-b border-gray-800">
      <h1 className="text-base font-bold">{title}</h1>
      <div className="flex items-center gap-2 h-7 ">{icon}</div>
    </header>
  );
}

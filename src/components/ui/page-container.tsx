interface PageContainerProps {
  children: React.ReactNode;
}

export const PageContainer = ({ children }: PageContainerProps) => {
  return <div className="w-full space-y-6 p-6">{children}</div>;
};

export const PageHeader = ({ children }: PageContainerProps) => {
  return <div className="flex justify-between">{children}</div>;
};

export const PageHeaderContent = ({ children }: PageContainerProps) => {
  return <div className="space-y-1">{children}</div>;
};

export const PageTitle = ({ children }: PageContainerProps) => {
  return <h1 className="text-2xl font-bold tracking-tight">{children}</h1>;
};

export const PageDescription = ({ children }: PageContainerProps) => {
  return <p className="text-muted-foreground text-sm">{children}</p>;
};

export const PageActions = ({ children }: PageContainerProps) => {
  return <div className="flex items-center gap-2">{children}</div>;
};

export const PageContent = ({ children }: PageContainerProps) => {
  return <div className="space-y-6">{children}</div>;
};

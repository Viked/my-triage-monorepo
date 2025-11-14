'use client';

export default function Error() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">500</h1>
        <p className="text-xl text-muted-foreground">Internal Server Error</p>
      </div>
    </div>
  );
}

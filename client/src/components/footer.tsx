export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-card py-6 text-center">
      <p className="text-sm text-muted-foreground" data-testid="text-footer">
        © {new Date().getFullYear()} Crypto Autarky Store | All payments are final
      </p>
      <p className="mt-1 text-xs text-muted-foreground/70">
        100% self-hosted. No third-party services. Your data stays on your server.
      </p>
    </footer>
  );
}

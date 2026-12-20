function Spinner({ label = "Loading..." }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-6">
      <span className="h-6 w-6 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      <span className="text-sm text-gray-600">{label}</span>
    </div>
  );
}

export default Spinner;
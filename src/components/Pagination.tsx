interface PaginationProps {
  page: number;
  totalPages: number;
  disabled: boolean;
  onPageChange: (nextPage: number) => void;
}

function Pagination({
  page,
  totalPages,
  disabled,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 0) {
    return null;
  }
  return (
    <div className="pagination">
      <button
        type="button"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span>
        {" "}
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </div>
  );
}

export default Pagination;

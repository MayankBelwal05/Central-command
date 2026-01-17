import React, { useState } from 'react';

function DescriptionCell({ text }) {
  const [open, setOpen] = useState(false);

  if (!text) return <span>—</span>;

  const truncated = text.length > 50
    ? text.slice(0, 50) + '...'
    : text;

  return (
    <>
      <div className="text-sm text-gray-200">
        {truncated}
        {text.length > 50 && (
          <button
            onClick={() => setOpen(true)}
            className="ml-2 text-blue-400 hover:underline"
          >
            Read more
          </button>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
          <div className="bg-slate-700 p-6 rounded-md w-2/3 max-w-2xl">
            <h3 className="text-lg font-semibold text-white mb-3">
              Permission Description
            </h3>
            <p className="text-gray-200 whitespace-pre-wrap">
              {text}
            </p>

            <div className="flex justify-end mt-4">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DescriptionCell;

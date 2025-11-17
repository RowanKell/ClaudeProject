import { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import { api } from '../api';

export default function ImportCSV() {
  const [file, setFile] = useState(null);
  const [account, setAccount] = useState('');
  const [bankFormat, setBankFormat] = useState('generic');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  async function handleImport(e) {
    e.preventDefault();
    if (!file || !account) {
      alert('Please select a file and enter an account name');
      return;
    }

    setImporting(true);
    setResult(null);

    try {
      const importResult = await api.importCSV(file, account, bankFormat);
      setResult(importResult);
      setFile(null);
      setAccount('');
    } catch (error) {
      console.error('Failed to import CSV:', error);
      alert('Failed to import CSV file');
    } finally {
      setImporting(false);
    }
  }

  function handleFileChange(e) {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.csv')) {
        alert('Please select a CSV file');
        return;
      }
      setFile(selectedFile);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Import CSV Statements</h1>
        <p className="text-sm text-gray-600 mt-1">
          Import transactions from your bank or credit card statements
        </p>
      </div>

      {/* Bank Format Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="flex-1 text-sm text-blue-800">
            <p className="font-semibold mb-2">Supported Bank Formats:</p>
            <ul className="list-disc list-inside space-y-1">
              <li><strong>Chase:</strong> Transaction Date, Description, Amount</li>
              <li><strong>Bank of America:</strong> Date, Description/Payee, Amount</li>
              <li><strong>American Express:</strong> Date, Description, Amount</li>
              <li><strong>Citi:</strong> Date, Description, Debit, Credit</li>
              <li><strong>Wells Fargo:</strong> Date, Description, Amount</li>
              <li><strong>Generic:</strong> Date, Description, Amount (works with most banks)</li>
            </ul>
            <p className="mt-3 text-blue-700">
              <strong>Note:</strong> Duplicate transactions are automatically detected and skipped based on date,
              description, amount, and account name.
            </p>
          </div>
        </div>
      </div>

      {/* Import Form */}
      <div className="bg-white rounded-lg shadow p-6">
        <form onSubmit={handleImport} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Bank Format
            </label>
            <select
              value={bankFormat}
              onChange={(e) => setBankFormat(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="generic">Generic (Most Banks)</option>
              <option value="chase">Chase</option>
              <option value="bofa">Bank of America</option>
              <option value="amex">American Express</option>
              <option value="citi">Citi</option>
              <option value="wells_fargo">Wells Fargo</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Account Name
            </label>
            <input
              type="text"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              placeholder="e.g., Chase Sapphire, BofA Checking"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="mt-1 text-xs text-gray-500">
              This helps identify which account the transactions came from
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV File
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
                id="csv-upload"
              />
              <label
                htmlFor="csv-upload"
                className="cursor-pointer flex flex-col items-center space-y-2"
              >
                {file ? (
                  <>
                    <FileText className="w-12 h-12 text-blue-600" />
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400" />
                    <p className="text-sm font-medium text-gray-900">Click to upload CSV file</p>
                    <p className="text-xs text-gray-500">or drag and drop</p>
                  </>
                )}
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={!file || !account || importing}
            className={`w-full px-4 py-3 rounded-md font-medium transition-colors ${
              !file || !account || importing
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {importing ? (
              <span className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Importing...</span>
              </span>
            ) : (
              'Import Transactions'
            )}
          </button>
        </form>
      </div>

      {/* Import Results */}
      {result && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-start space-x-3 mb-4">
            <CheckCircle className="w-6 h-6 text-green-600" />
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Import Complete</h2>
              <p className="text-sm text-gray-600">{result.message}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-sm text-blue-600">Total Rows</p>
              <p className="text-2xl font-bold text-blue-900">{result.total}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-sm text-green-600">Imported</p>
              <p className="text-2xl font-bold text-green-900">{result.imported}</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 text-center">
              <p className="text-sm text-yellow-600">Duplicates</p>
              <p className="text-2xl font-bold text-yellow-900">{result.duplicates}</p>
            </div>
          </div>

          {result.duplicates > 0 && result.duplicatesList && result.duplicatesList.length > 0 && (
            <div className="border-t border-gray-200 pt-4">
              <div className="flex items-start space-x-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Duplicate Transactions Detected
                  </h3>
                  <p className="text-xs text-gray-600">
                    These transactions were skipped because they already exist
                  </p>
                </div>
              </div>
              <div className="max-h-64 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Description</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {result.duplicatesList.slice(0, 10).map((dup, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900">{dup.date}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">{dup.description}</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">
                          ${parseFloat(dup.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.duplicatesList.length > 10 && (
                  <p className="text-xs text-gray-500 text-center py-2">
                    ...and {result.duplicatesList.length - 10} more
                  </p>
                )}
              </div>
            </div>
          )}

          {result.imported > 0 && result.transactions && result.transactions.length > 0 && (
            <div className="border-t border-gray-200 pt-4 mt-4">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">
                Recently Imported Transactions
              </h3>
              <div className="max-h-64 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Description</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Type</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {result.transactions.slice(0, 10).map((txn, idx) => (
                      <tr key={idx} className="hover:bg-gray-50">
                        <td className="px-4 py-2 text-sm text-gray-900">{txn.date}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">{txn.description}</td>
                        <td className="px-4 py-2 text-sm">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            txn.type === 'income' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {txn.type}
                          </span>
                        </td>
                        <td className={`px-4 py-2 text-sm text-right font-medium ${
                          txn.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${parseFloat(txn.amount).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {result.transactions.length > 10 && (
                  <p className="text-xs text-gray-500 text-center py-2">
                    ...and {result.transactions.length - 10} more
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

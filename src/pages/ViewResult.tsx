import React, { useState } from 'react';
import { Search, GraduationCap, Award, BookOpen, User } from 'lucide-react';

interface ResultData {
  student: {
    id: number;
    name: string;
    usn: string;
    department: string;
  };
  marks: {
    subject_name: string;
    marks: number;
  }[];
  summary: {
    total: number;
    maxTotal: number;
    percentage: string;
    grade: string;
  };
}

export function ViewResult() {
  const [usn, setUsn] = useState('');
  const [result, setResult] = useState<ResultData | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usn.trim()) return;

    setIsLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch(`/api/results/${usn.toUpperCase()}`);
      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.message || 'Student not found');
      }
    } catch (err) {
      setError('An error occurred while fetching results');
    } finally {
      setIsLoading(false);
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+':
      case 'A': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'B': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'C': return 'text-indigo-600 bg-indigo-50 border-indigo-200';
      case 'D':
      case 'E': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'F': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Search Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
        <h2 className="text-xl font-semibold text-slate-800 flex items-center gap-2 mb-4">
          <Search className="w-5 h-5 text-indigo-600" />
          Search Student Result
        </h2>
        
        <form onSubmit={handleSearch} className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <User className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              required
              value={usn}
              onChange={(e) => setUsn(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm transition-colors uppercase"
              placeholder="Enter Student USN (e.g. 1RV21CS001)"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="flex justify-center items-center py-3 px-8 border border-transparent rounded-xl shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {isLoading ? 'Searching...' : 'View Result'}
          </button>
        </form>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}
      </div>

      {/* Result Display Section */}
      {result && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Student Info Header */}
          <div className="bg-indigo-900 text-white p-8">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-3xl font-bold tracking-tight">{result.student.name}</h3>
                <div className="mt-2 flex items-center gap-4 text-indigo-200">
                  <span className="flex items-center gap-1.5 bg-indigo-800/50 px-3 py-1 rounded-lg text-sm font-medium">
                    <User className="w-4 h-4" /> {result.student.usn}
                  </span>
                  <span className="flex items-center gap-1.5 bg-indigo-800/50 px-3 py-1 rounded-lg text-sm font-medium">
                    <GraduationCap className="w-4 h-4" /> {result.student.department}
                  </span>
                </div>
              </div>
              <div className={`flex flex-col items-center justify-center w-24 h-24 rounded-2xl border-2 ${getGradeColor(result.summary.grade)}`}>
                <span className="text-sm font-medium opacity-80">Grade</span>
                <span className="text-4xl font-black">{result.summary.grade}</span>
              </div>
            </div>
          </div>

          {/* Marks Table */}
          <div className="p-8">
            <h4 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Academic Performance
            </h4>
            
            {result.marks.length > 0 ? (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Max Marks
                      </th>
                      <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Marks Obtained
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {result.marks.map((mark, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                          {mark.subject_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 text-right">
                          100
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900 text-right">
                          {mark.marks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-slate-50 font-semibold">
                    <tr>
                      <td className="px-6 py-4 text-sm text-slate-900">Total</td>
                      <td className="px-6 py-4 text-sm text-slate-900 text-right">{result.summary.maxTotal}</td>
                      <td className="px-6 py-4 text-sm text-indigo-600 text-right text-lg">{result.summary.total}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                <p className="text-slate-500">No marks have been recorded for this student yet.</p>
              </div>
            )}

            {/* Summary Cards */}
            {result.marks.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-indigo-600 mb-1">Overall Percentage</p>
                    <p className="text-3xl font-bold text-indigo-900">{result.summary.percentage}%</p>
                  </div>
                  <Award className="w-12 h-12 text-indigo-200" />
                </div>
                <div className={`border rounded-xl p-6 flex items-center justify-between ${getGradeColor(result.summary.grade).replace('bg-', 'bg-opacity-50 bg-')}`}>
                  <div>
                    <p className="text-sm font-medium mb-1 opacity-80">Final Grade</p>
                    <p className="text-3xl font-bold">{result.summary.grade}</p>
                  </div>
                  <GraduationCap className="w-12 h-12 opacity-20" />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

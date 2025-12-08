import { useState, useEffect } from "react";
import axios from "axios";
import { FaTrophy, FaMedal, FaAward, FaUsers, FaVoteYea } from "react-icons/fa";
import Footer from "../components/Footer";
import Loader from "../components/Loader";

// All election types
const ALL_ELECTION_TYPES = [
  { id: "SSG", label: "SSG Election" },
  { id: "BSIT", label: "BSIT Election" },
  { id: "BSA", label: "BSA Election" },
  { id: "BEED", label: "BEED Election" },
  { id: "CRIMINOLOGY", label: "CRIMINOLOGY Election" },
];

// SSG Positions
const SSG_POSITIONS = [
  { key: "president", label: "President" },
  { key: "vice_president", label: "Vice President" },
  { key: "secretary", label: "Secretary" },
  { key: "treasurer", label: "Treasurer" },
  { key: "auditor", label: "Auditor" },
  { key: "mmo", label: "MMO" },
];

// Department Positions
const DEPT_POSITIONS = [
  { key: "president", label: "President" },
  { key: "vice_president", label: "Vice President" },
  { key: "secretary", label: "Secretary" },
  { key: "treasurer", label: "Treasurer" },
  { key: "mmo", label: "MMO" },
  { key: "representatives", label: "Representatives" },
];

// Medal colors for rankings
const getRankStyle = (rank) => {
  switch (rank) {
    case 1:
      return {
        bg: "bg-gradient-to-r from-yellow-400 to-yellow-600",
        icon: <FaTrophy className="text-yellow-300 text-2xl" />,
        label: "1st Place",
        border: "border-yellow-500",
      };
    case 2:
      return {
        bg: "bg-gradient-to-r from-gray-300 to-gray-500",
        icon: <FaMedal className="text-gray-200 text-2xl" />,
        label: "2nd Place",
        border: "border-gray-400",
      };
    case 3:
      return {
        bg: "bg-gradient-to-r from-amber-600 to-amber-800",
        icon: <FaAward className="text-amber-300 text-2xl" />,
        label: "3rd Place",
        border: "border-amber-600",
      };
    default:
      return {
        bg: "bg-base-300",
        icon: <span className="text-xl font-bold">{rank}</span>,
        label: `${rank}th Place`,
        border: "border-base-300",
      };
  }
};

export default function ElectionResults() {
  const [selectedElection, setSelectedElection] = useState("SSG");
  const [results, setResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [totalVoters, setTotalVoters] = useState(0);
  const [electionStatus, setElectionStatus] = useState("CLOSED");

  const admin = JSON.parse(localStorage.getItem("AdminData"));
  const adminDepartments = admin?.[0]?.departments?.split(",") || [];

  // Filter election types based on admin's departments
  const getFilteredElectionTypes = () => {
    return ALL_ELECTION_TYPES.filter((election) => {
      if (adminDepartments.includes("SSG") && election.id === "SSG") return true;
      if (adminDepartments.includes("BSIT") && election.id === "BSIT") return true;
      if (adminDepartments.includes("BSA") && election.id === "BSA") return true;
      if (adminDepartments.includes("BEED") && election.id === "BEED") return true;
      if (adminDepartments.includes("CRIMINOLOGY") && election.id === "CRIMINOLOGY") return true;
      return false;
    });
  };

  const filteredElectionTypes = getFilteredElectionTypes();

  // Get positions based on election type
  const getPositions = () => {
    if (selectedElection === "SSG") {
      return SSG_POSITIONS;
    }
    return DEPT_POSITIONS;
  };

  const positions = getPositions();

  // Fetch election results
  const fetchResults = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        `http://localhost:3004/smart-vote/get-election-results/${selectedElection}`
      );

      if (response.data.success) {
        setResults(response.data.data.results || {});
        setTotalVoters(response.data.data.totalVoters || 0);
      }
    } catch (error) {
      console.error("Error fetching results:", error);
    }

    // Also fetch election status
    try {
      const statusResponse = await axios.post(
        `http://localhost:3004/smart-vote/get-election-schedule/${selectedElection}`
      );
      if (statusResponse.data.success) {
        setElectionStatus(statusResponse.data.data[0]?.status || "CLOSED");
      }
    } catch (error) {
      console.error("Error fetching election status:", error);
    }

    setIsLoading(false);
  };

  useEffect(() => {
    if (filteredElectionTypes.length > 0) {
      setSelectedElection(filteredElectionTypes[0].id);
    }
  }, []);

  useEffect(() => {
    fetchResults();
  }, [selectedElection]);

  // Calculate percentage
  const getPercentage = (votes) => {
    if (totalVoters === 0) return 0;
    return ((votes / totalVoters) * 100).toFixed(1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-base-200 overflow-auto">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75">
          <Loader />
        </div>
      )}

      <main className="flex-1 p-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <FaTrophy className="text-yellow-500" />
              Election Results
            </h1>
            <p className="text-gray-500 mt-1">
              View the ranking of candidates for each position
            </p>
          </div>

          {/* Election Type Selector */}
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Election:</span>
            <select
              className="select select-bordered"
              value={selectedElection}
              onChange={(e) => setSelectedElection(e.target.value)}
            >
              {filteredElectionTypes.map((election) => (
                <option key={election.id} value={election.id}>
                  {election.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="stat bg-base-100 rounded-xl shadow">
            <div className="stat-figure text-primary">
              <FaVoteYea className="text-3xl" />
            </div>
            <div className="stat-title">Total Votes Cast</div>
            <div className="stat-value text-primary">{totalVoters}</div>
          </div>
          <div className="stat bg-base-100 rounded-xl shadow">
            <div className="stat-figure text-secondary">
              <FaUsers className="text-3xl" />
            </div>
            <div className="stat-title">Positions</div>
            <div className="stat-value text-secondary">{positions.length}</div>
          </div>
          <div className="stat bg-base-100 rounded-xl shadow">
            <div className="stat-figure">
              {electionStatus === "OPEN" ? (
                <span className="badge badge-success badge-lg">ONGOING</span>
              ) : (
                <span className="badge badge-error badge-lg">CLOSED</span>
              )}
            </div>
            <div className="stat-title">Election Status</div>
            <div className="stat-value text-sm">{selectedElection}</div>
          </div>
        </div>

        {/* Results by Position */}
        {positions.map((position) => {
          const positionResults = results[position.key] || [];

          return (
            <div key={position.key} className="mb-8">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <span className="badge badge-primary badge-lg">
                  {position.label}
                </span>
              </h2>

              {positionResults.length === 0 ? (
                <div className="bg-base-100 rounded-xl p-8 text-center text-gray-500 shadow">
                  No votes recorded yet for this position
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {positionResults.map((candidate, index) => {
                    const rank = index + 1;
                    const style = getRankStyle(rank);
                    const percentage = getPercentage(candidate.votes);

                    return (
                      <div
                        key={candidate.name}
                        className={`card bg-base-100 shadow-lg border-2 ${style.border} transition-transform hover:scale-105`}
                      >
                        <div className={`${style.bg} text-white px-4 py-2 rounded-t-xl flex items-center justify-between`}>
                          <span className="font-bold">{style.label}</span>
                          {style.icon}
                        </div>
                        <div className="card-body p-4">
                          <h3 className="card-title text-lg">{candidate.name}</h3>
                          <div className="flex justify-between items-center mt-2">
                            <span className="text-2xl font-bold text-primary">
                              {candidate.votes}
                            </span>
                            <span className="text-sm text-gray-500">votes</span>
                          </div>
                          {/* Progress bar */}
                          <div className="w-full bg-base-200 rounded-full h-3 mt-2">
                            <div
                              className={`h-3 rounded-full ${
                                rank === 1
                                  ? "bg-yellow-500"
                                  : rank === 2
                                  ? "bg-gray-400"
                                  : rank === 3
                                  ? "bg-amber-600"
                                  : "bg-primary"
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <div className="text-right text-sm text-gray-500 mt-1">
                            {percentage}% of total votes
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* No Results Message */}
        {Object.keys(results).length === 0 && !isLoading && (
          <div className="bg-base-100 rounded-xl p-12 text-center shadow">
            <FaVoteYea className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-500">No Results Yet</h3>
            <p className="text-gray-400 mt-2">
              Votes will appear here once students start voting
            </p>
          </div>
        )}
      </main>

      <div className="mb-4">
        <Footer />
      </div>
    </div>
  );
}

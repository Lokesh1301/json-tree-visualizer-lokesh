import React, { useState, useCallback } from "react";
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";

function App() {
  const [jsonInput, setJsonInput] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [matchFound, setMatchFound] = useState("");
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const generateTree = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const newNodes = [];
      const newEdges = [];
      let y = 0;

      const createNodes = (obj, parentId = null, path = "$", depth = 0) => {
        const nodeId = path;
        const nodeType = Array.isArray(obj)
          ? "array"
          : typeof obj === "object" && obj !== null
          ? "object"
          : "primitive";

        newNodes.push({
          id: nodeId,
          position: { x: depth * 250, y: y * 100 },
          data: { label: `${path}` },
          style: {
            background:
              nodeType === "object"
                ? "#c3dafe"
                : nodeType === "array"
                ? "#b9fbc0"
                : "#ffd6a5",
            padding: 10,
            borderRadius: 8,
          },
        });
        y++;

        if (parentId) {
          newEdges.push({
            id: `${parentId}-${nodeId}`,
            source: parentId,
            target: nodeId,
          });
        }

        if (typeof obj === "object" && obj !== null) {
          for (const key in obj) {
            const newPath = Array.isArray(obj)
              ? `${path}[${key}]`
              : `${path}.${key}`;
            createNodes(obj[key], nodeId, newPath, depth + 1);
          }
        }
      };

      createNodes(parsed);
      setNodes(newNodes);
      setEdges(newEdges);
      setError("");
      setMatchFound("");
    } catch {
      setError("Invalid JSON format");
      setNodes([]);
      setEdges([]);
    }
  };

  const handleSearch = useCallback(() => {
    if (!search) {
      setMatchFound("");
      return;
    }
    const found = nodes.find((el) => el.id === search);
    if (found) {
      setMatchFound("Match found");
      setNodes((els) =>
        els.map((el) =>
          el.id === search
            ? {
                ...el,
                style: { ...el.style, border: "2px solid red" },
              }
            : el
        )
      );
    } else {
      setMatchFound("No match found");
    }
  }, [search, nodes]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ width: "30%", padding: "20px", borderRight: "1px solid #ccc" }}>
        <h2>JSON Tree Visualizer</h2>
        <textarea
          rows="10"
          style={{ width: "100%", border: "1px solid #999", borderRadius: 4 }}
          placeholder='Paste your JSON here...'
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
        ></textarea>
        <button onClick={generateTree} style={{ marginTop: "10px" }}>
          Visualize
        </button>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <hr />
        <input
          type="text"
          placeholder="Search JSON path (e.g. $.user.name)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%", marginTop: "10px" }}
        />
        <button onClick={handleSearch} style={{ marginTop: "5px" }}>
          Search
        </button>
        {matchFound && <p>{matchFound}</p>}
      </div>

      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <MiniMap />
          <Controls />
          <Background />
        </ReactFlow>
      </div>
    </div>
  );
}

export default App;

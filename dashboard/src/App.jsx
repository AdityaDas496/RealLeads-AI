import {
  useEffect,
  useState
}
from "react";

import {
  supabase
}
from "./supabase.js";

function getColor(category) {

  if (category === "hot") {
    return "#ff4d4f";
  }

  if (category === "warm") {
    return "#faad14";
  }

  return "#52c41a";
}

export default function App() {

  const [leads, setLeads] =
    useState([]);

  const [
    selectedLead,
    setSelectedLead
  ] = useState(null);
    
  const [
    messages,
    setMessages
  ] = useState([]);

  async function fetchLeads() {

    const { data, error } =
      await supabase
        .from("leads")
        .select("*")
        .order(
          "updated_at",
          { ascending: false }
        );

        console.log(data);
        console.log(error);

    if (!error) {
      setLeads(data);
    }
    console.log(
      "Fetched leads:",
      data
    );
  }

  async function fetchMessages(
    phone
  ) {
  
    const {
      data,
      error
    } = await supabase
  
      .from("messages")
  
      .select("*")
  
      .eq("phone", phone)
  
      .order(
        "created_at",
        { ascending: true }
      );
  
    if (!error) {
      setMessages(data);
    }
  }

  useEffect(() => {

    fetchLeads();
  
    const channel =
      supabase
        .channel("realtime-leads")
  
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "leads"
          },
  
          (payload) => {
  
            console.log(
              "Realtime insert:",
              payload
            );
  
            fetchLeads();
          }
        )
  
        .subscribe();
  
    return () => {
      supabase.removeChannel(channel);
    };
  
  }, []);

  return (

    <div
      style={{
        minHeight: "100vh",
        background: "#0f1117",
        color: "white",
        padding: "40px",
        fontFamily: "Arial"
      }}
    >

      <h1
        style={{
          fontSize: "48px"
        }}
      >
        AI Real Estate CRM
      </h1>

      <p
        style={{
          color: "#aaa",
          marginBottom: "40px"
        }}
      >
        Live AI lead dashboard
      </p>

      <div
        style={{
          display: "grid",
          gap: "24px"
        }}
      >

        {leads.map((lead) => (

      <div
        key={lead.id}

        onClick={() => {

          setSelectedLead(lead);

          fetchMessages(
            lead.phone
          );
        }}
            style={{
              background: "#181c24",
              borderRadius: "20px",
              padding: "24px",
              border:
                "1px solid #2a2f3a",
              cursor: "pointer"
            }}
          >

            <div
              style={{
                display: "flex",
                justifyContent:
                  "space-between"
              }}
            >

              <div>

                <h2>
                  {lead.city}
                </h2>

                <p>
                  {lead.property_type}
                </p>

              </div>

              <div
                style={{
                  background:
                    getColor(
                      lead.lead_category
                    ),
                  padding:
                    "8px 16px",
                  borderRadius:
                    "999px"
                }}
              >
                {lead.lead_category}
              </div>

            </div>

            <div
              style={{
                marginTop: "20px"
              }}
            >

              <p>
                Budget:
                {" "}
                ₹{lead.budget}
              </p>

              <p>
                BHK:
                {" "}
                {lead.bhk}
              </p>

              <p>
                Score:
                {" "}
                {lead.lead_score}
              </p>

              <p>
                Motivation:
                {" "}
                {lead.motivation}
              </p>

            </div>

          </div>
        ))}

      </div>

      {
  selectedLead && (

    <div
      style={{

        position: "fixed",

        top: 0,

        right: 0,

        width: "400px",

        height: "100vh",

        background: "#1a1f2b",

        borderLeft:
          "1px solid #333",

        padding: "20px",

        display: "flex",

        flexDirection: "column",

        overflow: "hidden"
      }}
    >

      <h2
        style={{
          marginBottom: "20px"
        }}
      >
        Conversation
      </h2>
      <div
  style={{

    background: "#232938",

    padding: "16px",

    borderRadius: "16px",

    marginBottom: "24px"
  }}
>

  <h3
    style={{
      marginBottom: "12px"
    }}
  >
    AI Lead Insights
  </h3>

  <p>
    <strong>Intent:</strong>
    {" "}
    {selectedLead.intent || "Unknown"}
  </p>

  <p>
    <strong>Budget:</strong>
    {" "}
    ₹{
      selectedLead.budget
      ?.toLocaleString()
      || "N/A"
    }
  </p>

  <p>
    <strong>BHK:</strong>
    {" "}
    {selectedLead.bhk || "N/A"}
  </p>

  <p>
    <strong>Property Type:</strong>
    {" "}
    {
      selectedLead.property_type
      || "N/A"
    }
  </p>

  <p>
    <strong>Location Preference:</strong>
    {" "}
    {
      selectedLead.location_preference
      || "N/A"
    }
  </p>

  <p>
    <strong>Lifestyle Preference:</strong>
    {" "}
    {
      selectedLead.semantic_preference
      || "N/A"
    }
  </p>

  <p>
    <strong>Lead Score:</strong>
    {" "}
    {selectedLead.lead_score}
  </p>

  <p>
    <strong>Motivation:</strong>
    {" "}
    {selectedLead.motivation}
  </p>

  <p
  style={{
    marginTop: "14px",
    lineHeight: "1.5"
  }}
  >
  <strong>AI Summary:</strong>

  <br /><br />

  {selectedLead.summary}
  </p>

</div>

      <button
        onClick={() => {

          setSelectedLead(null);

          setMessages([]);
        }}

        style={{
          marginBottom: "20px",
          padding: "8px 16px",
          borderRadius: "10px",
          border: "none",
          cursor: "pointer"
        }}
      >
        Close
      </button>

      <div
        style={{

          flex: 1,

          overflowY: "auto",

          display: "flex",

          flexDirection: "column",

          gap: "16px",

          paddingRight: "6px",

          marginTop: "10px"
        }}
      >

        {messages.map(msg => (

          <div
            key={msg.id}

            style={{

              background:
                msg.sender === "user"
            
                ? "#2563eb"
            
                : "#2d3748",
            
              padding: "14px",
            
              borderRadius: "14px",
            
              alignSelf:
                msg.sender === "user"
            
                ? "flex-end"
            
                : "flex-start",
            
              maxWidth: "90%",
            
              wordBreak: "break-word",
            
              lineHeight: "1.5"
            }}
          >

            <p
              style={{
                fontSize: "12px",
                opacity: 0.7,
                marginBottom: "6px"
              }}
            >
              {msg.sender}
            </p>

            <p>
              {msg.message}
            </p>

          </div>
        ))}

      </div>

    </div>
  )
}

    </div>
  );
}
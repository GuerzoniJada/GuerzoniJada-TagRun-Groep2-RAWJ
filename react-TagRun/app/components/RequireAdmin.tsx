// import { useNavigate } from "react-router";
// import { useAuth } from "../contexts/AuthContext";

// function UnauthorizedPage() {
//   const navigate = useNavigate();
  
//   return (
//     <div style={{
//       display: 'flex',
//       flexDirection: 'column',
//       alignItems: 'center',
//       justifyContent: 'center',
//       minHeight: '100vh',
//       backgroundColor: '#1a1a2e',
//       color: 'white',
//       fontFamily: 'Inter, sans-serif',
//       padding: '20px',
//       textAlign: 'center'
//     }}>
//       <h1 style={{ fontSize: '6rem', margin: '0', color: '#ff6b6b' }}>401</h1>
//       <h2 style={{ fontSize: '2rem', margin: '10px 0' }}>Unauthorized</h2>
//       <p style={{ fontSize: '1.2rem', color: '#888', marginBottom: '30px' }}>
//         Je hebt geen toegang tot deze pagina. Log eerst in als admin.
//       </p>
//       <button
//         onClick={() => navigate('/admin/login')}
//         style={{
//           padding: '12px 30px',
//           fontSize: '1rem',
//           backgroundColor: '#4ecdc4',
//           color: 'white',
//           border: 'none',
//           borderRadius: '8px',
//           cursor: 'pointer',
//           fontWeight: 'bold'
//         }}
//       >
//         Ga naar login
//       </button>
//     </div>
//   );
// }

// export default function RequireAdmin({ children }: { children: JSX.Element }) {
//   const { loading, loggedIn } = useAuth();

//   if (loading) {
//     return (
//       <div style={{ padding: "20px", textAlign: "center" }}>
//         <p>Authenticatie controleren...</p>
//       </div>
//     );
//   }

//   if (!loggedIn) {
//     return <UnauthorizedPage />;
//   }

//   return children;
// }

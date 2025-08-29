import React, { useState, useEffect, useCallback } from "react"; // Added useCallback
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { API_BASE, GOOGLE_CLIENT_ID } from "./config";
import { OrganizationProvider } from "./contexts/OrganizationContext";
import { useDataAccess } from "./hooks/useDataAccess";
import { useOrganization } from "./contexts/OrganizationContext";

// Components
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

// Pages
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Clients from "./pages/Clients";
import Analytics from "./pages/Analytics";
import TeamMemberDetail from "./pages/TeamMemberDetail";
import EditTeamMember from "./pages/EditTeamMember";
import EditClient from "./pages/EditClient";
import EditProject from "./pages/EditProject";
import Team from "./pages/Team";
import ProjectDetail from "./pages/ProjectDetail";
import SignIn from "./pages/SignIn";
import UserSettings from "./pages/UserSettings";
import CreateProject from "./pages/CreateProject";
import WelcomeSetup from "./pages/WelcomeSetup";
import Unauthorized from "./pages/Unauthorized";
import CreateClient from "./pages/CreateClient";

import { PERMISSIONS } from "./utils/Roles";

async function safeJsonFetch(url, fallback = []) {
  try {
    const res = await fetch(url);
    if (!res.ok) return fallback;
    if (!res.headers.get("content-type")?.includes("application/json")) return fallback;
    return await res.json();
  } catch {
    return fallback;
  }
}

function AppContent() {
  const { currentUser, currentOrganization, updateSession } = useOrganization();
  const { 
    getFilteredClients, 
    getFilteredProjects, 
    getFilteredUsers, 
    getFilteredActivities,
    getFilteredTeam,
    getFilteredDocuments,
    getFilteredNotes
  } = useDataAccess();

  const [allClients, setAllClients] = useState([]);
  const [allProjects, setAllProjects] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allActivities, setAllActivities] = useState([]);
  const [allDocuments, setAllDocuments] = useState([]);
  const [allNotes, setAllNotes] = useState([]);
  const [allTeam, setAllTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtered data based on user permissions
  const clients = getFilteredClients(allClients);
  const projects = getFilteredProjects(allProjects, allClients);
  const users = getFilteredUsers(allUsers);
  const activities = getFilteredActivities(allActivities);
  const team = getFilteredTeam(allTeam);
  const documents = getFilteredDocuments(allDocuments);
  const notes = getFilteredNotes(allNotes);

  // Fixed: Use useCallback to memoize fetchAllData
  const fetchAllData = useCallback(async () => {
    if (!currentOrganization || !currentUser) {
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      
      const [
        clientsData,
        projectsData,
        usersData,
        activitiesData,
        documentsData,
        notesData,
        teamData
      ] = await Promise.all([
        safeJsonFetch(`${API_BASE}/clients`),
        safeJsonFetch(`${API_BASE}/projects`),
        safeJsonFetch(`${API_BASE}/users`),
        safeJsonFetch(`${API_BASE}/activities`),
        safeJsonFetch(`${API_BASE}/documents`),
        safeJsonFetch(`${API_BASE}/notes`),
        safeJsonFetch(`${API_BASE}/team`)
      ]);
      
      setAllClients(clientsData);
      setAllProjects(projectsData);
      setAllUsers(usersData);
      setAllActivities(activitiesData);
      setAllDocuments(documentsData);
      setAllNotes(notesData);
      setAllTeam(teamData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [currentOrganization, currentUser]); // Fixed: Added dependencies

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]); // Fixed: Now includes fetchAllData dependency

    // CRUD handlers with create client
  async function handleCreateClient(newClient) {
  try {
    await fetch(`${API_BASE}/clients`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newClient)
    });
    await fetchAllData();
  } catch (error) {
    console.error('Error creating client:', error);
  }
}

  // CRUD handlers with organization scoping
  async function handleEditClient(updatedClient) {
    try {
      await fetch(`${API_BASE}/clients/${updatedClient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updatedClient,
          organizationId: currentOrganization.id
        })
      });
      await fetchAllData();
    } catch (error) {
      console.error('Error updating client:', error);
    }
  }

  async function handleEditProject(updatedProject) {
    try {
      await fetch(`${API_BASE}/projects/${updatedProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updatedProject,
          organizationId: currentOrganization.id
        })
      });
      await fetchAllData();
    } catch (error) {
      console.error('Error updating project:', error);
    }
  }

  async function handleCreateProject(newProject) {
    try {
      await fetch(`${API_BASE}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProject,
          organizationId: currentOrganization.id
        })
      });
      await fetchAllData();
    } catch (error) {
      console.error('Error creating project:', error);
    }
  }

  async function handleEditTeamMember(updatedMember, isUserCollection = true) {
  try {
    if (isUserCollection) {
      // Update in users collection
      await fetch(`${API_BASE}/users/${updatedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedMember)
      });
    } else {
      // Update in team collection
      await fetch(`${API_BASE}/team/${updatedMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updatedMember,
          organizationId: currentOrganization.id
        })
      });
    }
    await fetchAllData();
  } catch (error) {
    console.error('Error updating team member:', error);
  }
}


  async function handleDeleteTeamMember(id) {
    try {
      await fetch(`${API_BASE}/team/${id}`, { method: "DELETE" });
      await fetchAllData();
    } catch (error) {
      console.error('Error deleting team member:', error);
    }
  }

  async function handleUserUpdate(updatedUser) {
    try {
      updateSession(updatedUser, currentOrganization);
      
      // Update in database
      await fetch(`${API_BASE}/users/${updatedUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedUser)
      });
    } catch (error) {
      console.error('Error updating user:', error);
    }
  }

  if (!currentUser) {
    return <SignIn />;
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-xl font-semibold">
        Loading your workspace...
      </div>
    );
  }

return (
  <div className="flex min-h-screen bg-gray-50">
    <Sidebar 
      organization={currentOrganization} 
      user={currentUser}
    />
    <div className="flex-1 flex flex-col ml-64 min-h-screen">
      <Navbar 
        organization={currentOrganization} 
        user={currentUser} 
      />
      <main className="flex-1 p-6 overflow-y-auto">
        <Routes>
          <Route path="/login" element={<SignIn />} />
          <Route path="/welcome-setup" element={
            <ProtectedRoute requireSetup={false}>
              <WelcomeSetup />
            </ProtectedRoute>
          } />
          <Route path="/unauthorized" element={<Unauthorized />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard
                projects={projects}
                clients={clients}
                activities={activities}
                user={currentUser}
                organization={currentOrganization}
              />
            </ProtectedRoute>
          } />
          
          <Route path="/projects" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.VIEW_ASSIGNED_PROJECTS}>
              <Projects projects={projects} clients={clients} team={users} />
            </ProtectedRoute>
          } />
          
          <Route path="/projects/new" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_ASSIGNED_PROJECTS}>
              <CreateProject clients={clients} team={team} users={users} onCreate={handleCreateProject} />
            </ProtectedRoute>
          } />
          
          <Route path="/projects/:projectId" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.VIEW_ASSIGNED_PROJECTS}>
              <ProjectDetail projects={projects} clients={clients} team={team} users={users} documents={documents} />
            </ProtectedRoute>
          } />
          
          <Route path="/projects/:projectId/edit" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_ASSIGNED_PROJECTS}>
              <EditProject projects={projects} clients={clients} team={team} users={users} onSave={handleEditProject} />
            </ProtectedRoute>
          } />
          
          <Route path="/clients" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.VIEW_ASSIGNED_CLIENTS}>
              <Clients clients={clients} projects={projects} />
            </ProtectedRoute>
          } />
          
          <Route path="/clients/new" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_ASSIGNED_CLIENTS}>
              <CreateClient users={users} team={team} onCreate={handleCreateClient} />
            </ProtectedRoute>
          } />

          <Route path="/clients/:clientId" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.VIEW_ASSIGNED_CLIENTS}>
              <EditClient
                clients={clients}
                projects={projects}
                team={users}
                users={users}
                documents={documents}
                notes={notes}
                onSave={handleEditClient}
              />
            </ProtectedRoute>
          } />
          
          <Route path="/analytics" element={
            <ProtectedRoute>
              <Analytics projects={projects} analytics={[]} clients={clients} />
            </ProtectedRoute>
          } />
          
          <Route path="/team" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_USERS}>
              <Team team={team} users={users} organization={currentOrganization} onDelete={handleDeleteTeamMember} />
            </ProtectedRoute>
          } />
          
          <Route path="/team/:memberId" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_USERS}>
              <TeamMemberDetail team={team} users={users} />
            </ProtectedRoute>
          } />
          
          <Route path="/team/:memberId/edit" element={
            <ProtectedRoute requiredPermission={PERMISSIONS.MANAGE_USERS}>
              <EditTeamMember team={team} users={users} onSave={handleEditTeamMember} />
            </ProtectedRoute>
          } />
          
          <Route path="/user-settings" element={
            <ProtectedRoute>
              <UserSettings user={currentUser} onUpdate={handleUserUpdate} />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  </div>
);
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <OrganizationProvider>
        <Router>
          <AppContent />
        </Router>
      </OrganizationProvider>
    </GoogleOAuthProvider>
  );
}

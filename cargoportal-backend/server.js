const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001; // Choose a port that doesn't conflict with your React app

// In-memory "database" for demonstration purposes.
// In a real application, you would use a database like PostgreSQL, MongoDB, etc.
let users = [];
let agentUsers = [];

// Middleware
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Enable parsing of JSON request bodies

// --- API Endpoints ---

// --- Admin Users Endpoints ---

app.get('/api/users', (req, res) => {
  res.json(users);
});

app.post('/api/users', (req, res) => {
  const newUser = req.body;
  
  // Basic validation
  if (!newUser || !newUser.adminId) {
    return res.status(400).json({ message: 'Invalid user data. Admin ID is required.' });
  }

  console.log('Received new user data:', newUser);
  users.push(newUser); // Add the new user to our in-memory array

  // Respond with a success message and the created user data
  res.status(201).json({ message: 'User created successfully!', data: newUser });
});

app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const updatedUserData = req.body;

  const userIndex = users.findIndex(user => user.adminId === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  // Merge existing data with new data, ensuring the ID remains unchanged
  users[userIndex] = { ...users[userIndex], ...updatedUserData, adminId: id };
  
  console.log('Updated user data:', users[userIndex]);

  res.json({ message: 'User updated successfully!', data: users[userIndex] });
});

app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;

  const userIndex = users.findIndex(user => user.adminId === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: 'User not found' });
  }

  users.splice(userIndex, 1); // Remove the user from the array
  console.log(`Deleted user with ID: ${id}`);

  res.json({ message: 'User deleted successfully!' });
});

// --- Agent Users Endpoints ---

app.get('/api/agent-users', (req, res) => {
  res.json(agentUsers);
});

app.post('/api/agent-users', (req, res) => {
  const newAgent = req.body;
  
  // The form uses 'adminId' as the name for the user ID field
  if (!newAgent || !newAgent.adminId) {
    return res.status(400).json({ message: 'Invalid agent data. User ID is required.' });
  }

  // Rename for clarity on the backend and match the frontend's table rendering
  const agentToAdd = { ...newAgent, userId: newAgent.adminId };

  console.log('Received new agent data:', agentToAdd);
  agentUsers.push(agentToAdd);

  res.status(201).json({ message: 'Agent created successfully!', data: agentToAdd });
});

app.put('/api/agent-users/:id', (req, res) => {
  const { id } = req.params;
  const updatedAgentData = req.body;

  const agentIndex = agentUsers.findIndex(agent => agent.userId === id);

  if (agentIndex === -1) {
    return res.status(404).json({ message: 'Agent not found' });
  }

  agentUsers[agentIndex] = { ...agentUsers[agentIndex], ...updatedAgentData, userId: id };
  
  console.log('Updated agent data:', agentUsers[agentIndex]);

  res.json({ message: 'Agent updated successfully!', data: agentUsers[agentIndex] });
});

app.delete('/api/agent-users/:id', (req, res) => {
  const { id } = req.params;

  const agentIndex = agentUsers.findIndex(agent => agent.userId === id);

  if (agentIndex === -1) {
    return res.status(404).json({ message: 'Agent not found' });
  }

  agentUsers.splice(agentIndex, 1);
  console.log(`Deleted agent with ID: ${id}`);

  res.json({ message: 'Agent deleted successfully!' });
});

app.listen(PORT, () => {
  console.log(`Backend server is running on http://localhost:${PORT}`);
});
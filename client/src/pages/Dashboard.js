import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Tabs,
  Tab,
  Box,
  CircularProgress,
  Alert,
  Chip
} from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [events, setEvents] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserEvents();
  }, []);

  const fetchUserEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/user/my-events');
      setEvents({
        upcoming: response.data.upcoming,
        past: response.data.past
      });
    } catch (err) {
      setError('Failed to fetch your events');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRegistration = async (eventId) => {
    try {
      await axios.delete(`http://localhost:5000/api/events/${eventId}/cancel`);
      // Refresh events after cancellation
      fetchUserEvents();
    } catch (err) {
      setError('Failed to cancel registration');
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  const displayEvents = tabValue === 0 ? events.upcoming : events.past;

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Dashboard
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
          <Tab label={`Upcoming Events (${events.upcoming.length})`} />
          <Tab label={`Past Events (${events.past.length})`} />
        </Tabs>
      </Box>

      {displayEvents.length === 0 ? (
        <Alert severity="info">
          {tabValue === 0 
            ? "You don't have any upcoming events. Browse events to register!" 
            : "You haven't attended any past events yet."}
        </Alert>
      ) : (
        <Grid container spacing={3}>
          {displayEvents.map((event) => (
            <Grid item xs={12} md={6} key={event._id}>
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    {event.title}
                  </Typography>
                  
                  <Typography color="textSecondary" gutterBottom>
                    Organized by: {event.organizer}
                  </Typography>
                  
                  <Typography variant="body2" gutterBottom>
                    📍 {event.location}
                  </Typography>
                  
                  <Typography variant="body2" gutterBottom>
                    🕒 {formatDate(event.dateTime)}
                  </Typography>
                  
                  <Typography variant="body2" gutterBottom>
                    Category: {event.category}
                  </Typography>
                  
                  {tabValue === 0 && (
                    <Chip 
                      label={`Available: ${event.capacity - event.bookedSeats} seats`}
                      color="success"
                      size="small"
                      sx={{ mt: 1 }}
                    />
                  )}
                </CardContent>
                
                <CardActions>
                  <Button 
                    size="small" 
                    onClick={() => navigate(`/events/${event._id}`)}
                  >
                    View Details
                  </Button>
                  
                  {tabValue === 0 && (
                    <Button 
                      size="small" 
                      color="error"
                      onClick={() => handleCancelRegistration(event._id)}
                    >
                      Cancel Registration
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default Dashboard;
import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Box,
  CircularProgress,
  Alert,
  Divider,
  Paper
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import EventBusyIcon from '@mui/icons-material/EventBusy';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import CategoryIcon from '@mui/icons-material/Category';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  useEffect(() => {
    if (user && event) {
      // Check if current user is in attendees list
      setIsRegistered(event.attendees?.includes(user.id));
    }
  }, [user, event]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/events/${id}`);
      setEvent(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch event details');
      console.error('Error fetching event:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    try {
      setRegistering(true);
      const response = await axios.post(`http://localhost:5000/api/events/${id}/register`);
      setEvent(response.data.event);
      setIsRegistered(true);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to register for event');
      console.error('Registration error:', err);
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    try {
      setRegistering(true);
      const response = await axios.delete(`http://localhost:5000/api/events/${id}/cancel`);
      setEvent(response.data.event);
      setIsRegistered(false);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel registration');
      console.error('Cancellation error:', err);
    } finally {
      setRegistering(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isEventPast = () => {
    return new Date(event?.dateTime) < new Date();
  };

  const availableSeats = event ? event.capacity - event.bookedSeats : 0;

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !event) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'Event not found'}
        </Alert>
        <Button variant="contained" onClick={() => navigate('/events')}>
          Back to Events
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        {/* Main Event Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h4" gutterBottom>
                {event.title}
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                <Chip 
                  icon={<CategoryIcon />} 
                  label={event.category} 
                  color="primary" 
                  variant="outlined"
                />
                {event.tags?.map(tag => (
                  <Chip key={tag} label={tag} size="small" />
                ))}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <PersonIcon color="action" />
                    <Typography variant="body1">
                      <strong>Organizer:</strong> {event.organizer}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <LocationOnIcon color="action" />
                    <Typography variant="body1">
                      <strong>Location:</strong> {event.location}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AccessTimeIcon color="action" />
                    <Typography variant="body1">
                      <strong>Date & Time:</strong> {formatDate(event.dateTime)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" gutterBottom>
                About this event
              </Typography>
              <Typography variant="body1" paragraph>
                {event.description}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Registration Card */}
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, position: 'sticky', top: 20 }}>
            <Typography variant="h6" gutterBottom>
              Registration
            </Typography>
            
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="textSecondary">
                Available Seats
              </Typography>
              <Typography variant="h4" color={availableSeats > 0 ? 'success.main' : 'error.main'}>
                {availableSeats} / {event.capacity}
              </Typography>
            </Box>

            {isEventPast() ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                This event has already occurred
              </Alert>
            ) : availableSeats === 0 ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                Event is sold out
              </Alert>
            ) : (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  {availableSeats} seats remaining
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {event.attendees?.length || 0} people are attending
                </Typography>
              </Box>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {isAuthenticated ? (
              isRegistered ? (
                <Button
                  fullWidth
                  variant="outlined"
                  color="error"
                  onClick={handleCancelRegistration}
                  disabled={registering || isEventPast()}
                  startIcon={<EventBusyIcon />}
                >
                  {registering ? 'Cancelling...' : 'Cancel Registration'}
                </Button>
              ) : (
                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={handleRegister}
                  disabled={registering || availableSeats === 0 || isEventPast()}
                  startIcon={<EventAvailableIcon />}
                >
                  {registering ? 'Registering...' : 'Register Now'}
                </Button>
              )
            ) : (
              <Button
                fullWidth
                variant="contained"
                onClick={() => navigate('/login', { state: { from: `/events/${id}` } })}
              >
                Login to Register
              </Button>
            )}

            <Button
              fullWidth
              variant="text"
              onClick={() => navigate('/events')}
              sx={{ mt: 1 }}
            >
              Back to Events
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default EventDetails;
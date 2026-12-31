import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, Users, DollarSign, FileText } from 'lucide-react';
import organizerService from '../../services/organizerService';

const CreateEventModal = ({ isOpen, onClose, onCreated }) => {
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'hackathon',
    venueMode: 'offline',
    venueLocation: '',
    startDate: '', // ISO string
    endDate: '',
    registrationDeadline: '',
    capacity: '',
    registrationFee: ''
  });
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  const start = new Date(form.startDate);
  const end = new Date(form.endDate);
  const deadline = new Date(form.registrationDeadline);

  // Validate dates
  if (
    !form.startDate || !form.endDate || !form.registrationDeadline ||
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    !Number.isFinite(deadline.getTime())
  ) {
    alert('Please select valid event dates and times.');
    return;
  }

  if (start <= new Date()) {
    alert('Please select a future event start date.');
    return;
  }

  if (end <= start) {
    alert('Event end date must be after the start date.');
    return;
  }

  if (deadline <= new Date() || deadline > start) {
    alert('Registration deadline must be in the future and before the event starts.');
    return;
  }

  if (!form.capacity || Number(form.capacity) < 1) {
    alert('Please enter a valid event capacity.');
    return;
  }

  setLoading(true);

  try {
    const payload = {
      title: form.title.trim(),
      shortDescription: form.description.trim().slice(0, 120),
      description: form.description.trim(),
      category: form.category,
      venue: {
        mode: form.venueMode,
        location: form.venueLocation.trim(),
        address: ''
      },
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      registrationDeadline: deadline.toISOString(),
      capacity: Number(form.capacity),
      registrationFee: Number(form.registrationFee) || 0
    };

    await organizerService.createEvent(payload);

    alert('Event created successfully! It is now pending admin approval.');

    if (onCreated) {
      await onCreated();
    }

    onClose();
  } catch (err) {
    console.error('Create event failed:', err);
    alert(err.response?.data?.message || 'Failed to create event. Please try again.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <h2 className="text-xl font-bold">Create New Event</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10" aria-label="Close modal">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-sm font-semibold mb-1">Event Title</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><FileText className="w-4 h-4" /></span>
              <input
                type="text"
                name="title"
                required
                value={form.title}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
          {/* Description */}
          <div>
            <label className="block text-sm font-semibold mb-1">Description</label>
            <textarea
              name="description"
              rows={3}
              required
              value={form.description}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          {/* Category */}
          <div>
            <label className="block text-sm font-semibold mb-1">Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="w-full p-2.5 border rounded-lg">
              <option value="hackathon">Hackathon</option>
              <option value="workshop">Workshop</option>
              <option value="symposium">Symposium</option>
              <option value="coding">Coding</option>
              <option value="cultural">Cultural</option>
              <option value="sports">Sports</option>
              <option value="webinar">Webinar</option>
              <option value="other">Other</option>
            </select>
          </div>
          {/* Venue */}
          <div>
            <label className="block text-sm font-semibold mb-1">Venue Mode</label>
            <select name="venueMode" value={form.venueMode} onChange={handleChange} className="w-full p-2.5 border rounded-lg">
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Venue Location / Link</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><MapPin className="w-4 h-4" /></span>
              <input
                type="text"
                name="venueLocation"
                required
                value={form.venueLocation}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>
          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Start (date & time)</label>
              <input type="datetime-local" name="startDate" required value={form.startDate} onChange={handleChange} className="w-full p-2.5 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">End (date & time)</label>
              <input type="datetime-local" name="endDate" required value={form.endDate} onChange={handleChange} className="w-full p-2.5 border rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1">Registration Deadline</label>
            <input type="datetime-local" name="registrationDeadline" required value={form.registrationDeadline} onChange={handleChange} className="w-full p-2.5 border rounded-lg" />
          </div>
          {/* Capacity & Fee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Capacity</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><Users className="w-4 h-4" /></span>
                <input type="number" name="capacity" min="1" required value={form.capacity} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Registration Fee ($)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><DollarSign className="w-4 h-4" /></span>
                <input type="number" name="registrationFee" min="0" step="0.01" value={form.registrationFee} onChange={handleChange} className="w-full pl-10 pr-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            </div>
          </div>
          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg border text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading} className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center">
              {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEventModal;

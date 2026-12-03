
import { useEffect, useState } from "react";
import "./EmergencyContacts.css";

const API_URL = "http://localhost:5000/api/contacts";

function EmergencyContacts({ onCountChange }) {
  const [contacts, setContacts] = useState([]);
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("");
  const [message, setMessage] = useState("");

  // Get contacts from PostgreSQL
  const getContacts = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load contacts");
      }

      const data = await response.json();

      setContacts(data);

      if (onCountChange) {
        onCountChange(data.length);
      }
    } catch (error) {
      setMessage("Unable to load contacts. Check backend server.");
    }
  };

  // Load contacts when page opens
  useEffect(() => {
    getContacts();
  }, []);

  // Add new contact
  const addContact = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contact_name: contactName,
          phone,
          relationship
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not add contact");
      }

      setMessage("Contact added successfully!");
      setContactName("");
      setPhone("");
      setRelationship("");

      await getContacts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Delete contact
  const deleteContact = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete contact");
      }

      setMessage("Contact deleted successfully!");

      await getContacts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="contacts-container">
      <h2>Emergency Contacts</h2>
      <p>Add and manage your emergency contacts.</p>

      <form className="contact-form" onSubmit={addContact}>
        <input
          type="text"
          placeholder="Contact Name"
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          required
        />

        <input
          type="tel"
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Relationship"
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
        />

        <button type="submit">Add Contact</button>
      </form>

      {message && (
        <p className="contact-message">{message}</p>
      )}

      <h3>Saved Contacts</h3>

      <div className="contact-table-wrapper">
        <table className="contact-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Relationship</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {contacts.length === 0 ? (
              <tr>
                <td colSpan="5">No emergency contacts found.</td>
              </tr>
            ) : (
              contacts.map((contact) => (
                <tr key={contact.id}>
                  <td>{contact.id}</td>
                  <td>{contact.contact_name}</td>
                  <td>{contact.phone}</td>
                  <td>{contact.relationship || "-"}</td>
                  <td>
                    <button
                      className="delete-contact"
                      onClick={() => deleteContact(contact.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default EmergencyContacts;

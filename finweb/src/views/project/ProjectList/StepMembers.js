import React, { useState, useEffect } from 'react';
import { Input, Button, Select } from 'components/ui';
import axios from 'axios';
import { useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';

const Step3Members = ({
  membersList,
  setMembersList,
  rolesList,
  back,
  onFinish,
  loading,
  projectID,
}) => {
  const url = process.env.REACT_APP_API_URL;
  const token = useSelector((s) => s.auth.session.token);
  const decoded = jwtDecode(token);
  const OrganisationAuthorizeKey = decoded?.CoreOrganisationID;

  const [users, setUsers] = useState([]);
  const [rolesFromBackend, setRolesFromBackend] = useState([]);

  const [form, setForm] = useState({
    userID: null,
    roleID: null,
  });

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await axios.get(`${url}/service/LocalUser`, {
          headers: { OrganisationAuthorizeKey },
        });
        setUsers(res.data);
      } catch {
        toast.error('Failed to load users');
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const res = await axios.get(
          `${url}/service/hr/ProjectMemberRole/project?id=${projectID}`,
          { headers: { OrganisationAuthorizeKey } },
        );
        setRolesFromBackend(res.data);
      } catch {
        toast.error('Failed to load project roles');
      }
    };

    if (projectID) loadRoles();
  }, [projectID]);

  const addMember = () => {
    if (!form.userID) return toast.error('User required');
    if (!form.roleID) return toast.error('Role required');

    if (membersList.some((m) => m.userID === form.userID.value)) {
      return toast.error('User already added');
    }

    const selectedRole = rolesFromBackend.find(
      (r) => r.id === form.roleID.value,
    );

    setMembersList([
      ...membersList,
      {
        userID: form.userID.value,
        userLabel: form.userID.label,
        roleID: form.roleID.value,
        roleLabel: selectedRole?.name,
      },
    ]);

    setForm({ userID: null, roleID: null });
  };

  const deleteMember = (index) => {
    setMembersList(membersList.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
      <Select
        placeholder="Choose user"
        value={form.userID}
        onChange={(v) => setForm({ ...form, userID: v })}
        options={users.map((u) => ({
          value: u.id,
          label: `${u.firstName} ${u.lastName}`,
        }))}
      />

      <Select
        placeholder="Choose role"
        value={form.roleID}
        onChange={(v) => setForm({ ...form, roleID: v })}
        options={rolesFromBackend.map((r) => ({
          value: r.id,
          label: r.name,
        }))}
      />

      <Button size="sm" onClick={addMember}>
        + Add Member
      </Button>

      <div className="space-y-2 mt-6">
        {membersList.map((m, index) => (
          <div className="p-3 border rounded flex justify-between" key={index}>
            <div>
              <p>{m.userLabel}</p>
              <p className="text-sm opacity-70">{m.roleLabel}</p>
            </div>
            <button
              className="text-red-500"
              onClick={() => deleteMember(index)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4 border-t mt-6">
        {/* <Button onClick={back}>Back</Button> */}
        <Button
          variant="solid"
          disabled={loading}
          onClick={() =>
            membersList.length === 0
              ? toast.error('Add at least 1 member')
              : onFinish()
          }
        >
          {loading ? 'Submitting...' : 'Finish'}
        </Button>
      </div>
    </div>
  );
};

export default Step3Members;

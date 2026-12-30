import React, { useState, useEffect } from 'react';
import { Button, Select, Checkbox, Input } from 'components/ui';

import axios from 'axios';
import toast from 'react-hot-toast';
import { useSelector } from 'react-redux';
import { jwtDecode } from 'jwt-decode';

const staticRoles = [
  {
    name: 'Project Manager',
    description: 'Full control of the project',
    canManageProject: true,
    canManageTasks: true,
    canManageMilestones: true,
    canReviewDeliverables: true,
    canViewReports: true,
  },
  {
    name: 'Team Leader',
    description: 'Manages tasks in their area',
    canManageProject: true,
    canManageTasks: true,
    canManageMilestones: true,
    canReviewDeliverables: false,
    canViewReports: true,
  },
  {
    name: 'Contributor',
    description: 'Works on tasks',
    canManageProject: false,
    canManageTasks: true,
    canManageMilestones: false,
    canReviewDeliverables: false,
    canViewReports: true,
  },
  {
    name: 'Reviewer / QA',
    description: 'Reviews deliverables',
    canManageProject: false,
    canManageTasks: false,
    canManageMilestones: false,
    canReviewDeliverables: true,
    canViewReports: true,
  },
];

const Step2Roles = ({ rolesList, setRolesList, next, back, projectID }) => {
  const url = process.env.REACT_APP_API_URL;

  const token = useSelector((s) => s.auth.session.token);
  const decoded = jwtDecode(token);
  const OrganisationAuthorizeKey = decoded?.CoreOrganisationID;

  const [selected, setSelected] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [loadingStep2, setLoadingStep2] = useState(false);

  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    canManageProject: true,
    canManageTasks: true,
    canManageMilestones: true,
    canReviewDeliverables: true,
    canViewReports: true,
  });

  const addStaticRole = () => {
    if (!selected) return toast.error('Select a role');

    const role = staticRoles[selected.value];

    if (rolesList.some((x) => x.name === role.name)) {
      return toast.error('Role already added');
    }

    setRolesList([
      ...rolesList,
      {
        ...role,
        id: 0,
        projectID,
      },
    ]);

    setSelected(null);
  };

  const addNewRole = () => {
    if (!newRole.name.trim()) return toast.error('Role name required');
    if (!newRole.description.trim()) return toast.error('Description required');

    if (rolesList.some((x) => x.name === newRole.name)) {
      return toast.error('Role name already exists');
    }

    setRolesList([
      ...rolesList,
      {
        ...newRole,
        id: 0,
        projectID,
      },
    ]);

    setNewRole({
      name: '',
      description: '',
      canManageProject: false,
      canManageTasks: false,
      canManageMilestones: false,
      canReviewDeliverables: false,
      canViewReports: false,
    });

    setShowNew(false);
  };

  const deleteRole = (name) => {
    setRolesList(rolesList.filter((r) => r.name !== name));
  };

  const handleNextStep = async () => {
    if (rolesList.length === 0) return toast.error('Add at least one role');

    setLoadingStep2(true);

    try {
      for (const r of rolesList) {
        const payload = {
          id: 0,
          projectID,
          name: r.name,
          description: r.description,
          canManageProject: r.canManageProject,
          canManageTasks: r.canManageTasks,
          canManageMilestones: r.canManageMilestones,
          canReviewDeliverables: r.canReviewDeliverables,
          canViewReports: r.canViewReports,
        };

        await axios.post(`${url}/service/hr/ProjectMemberRole`, payload, {
          headers: { OrganisationAuthorizeKey },
        });
      }

      toast.success('Roles saved');
      next();
    } catch (err) {
      console.log(err);
      toast.error('Failed to save roles');
    }

    setLoadingStep2(false);
  };

  useEffect(() => {
    setRolesList(
      staticRoles.map((r) => ({
        ...r,
        id: 0,
        projectID,
      })),
    );
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-6 space-y-4">
      {/* <div className="p-4 border rounded">
        <Select
          placeholder="Select a static role"
          value={selected}
          onChange={(v) => setSelected(v)}
          options={staticRoles.map((r, idx) => ({
            value: idx,
            label: r.name,
          }))}
        />
        <Button className="mt-3" size="sm" onClick={addStaticRole}>
          Add Role
        </Button>
      </div> */}

      <Button size="sm" onClick={() => setShowNew(!showNew)}>
        + Create New Role
      </Button>

      {showNew && (
        <div className="p-4 border rounded space-y-3">
          <Input
            placeholder="Role name"
            value={newRole.name}
            onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
          />

          <Input
            placeholder="Description"
            textArea
            value={newRole.description}
            onChange={(e) =>
              setNewRole({ ...newRole, description: e.target.value })
            }
          />

          <div className="grid grid-cols-2 gap-4">
            {[
              ['canManageProject', 'Can Manage Project'],
              ['canManageTasks', 'Can Manage Tasks'],
              ['canManageMilestones', 'Can Manage Milestones'],
              ['canReviewDeliverables', 'Can Review Deliverables'],
              ['canViewReports', 'Can View Reports'],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between">
                <span>{label}</span>

                <Checkbox
                  checked={newRole[key]}
                  onChange={() =>
                    setNewRole({ ...newRole, [key]: !newRole[key] })
                  }
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <Button size="sm" onClick={addNewRole}>
              Save Role
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {rolesList.map((r) => (
          <div
            key={r.name}
            className="p-3 border rounded flex justify-between items-center"
          >
            <div>
              <p className="font-medium">{r.name}</p>
              <p className="text-sm opacity-70">{r.description}</p>
            </div>

            <button className="text-red-500" onClick={() => deleteRole(r.name)}>
              Delete
            </button>
          </div>
        ))}
      </div>

      <div className="flex justify-between pt-4 border-t mt-6">
        {/* <Button onClick={back}>Back</Button> */}

        <Button
          variant="solid"
          disabled={loadingStep2}
          onClick={handleNextStep}
        >
          {loadingStep2 ? 'Saving...' : 'Next'}
        </Button>
      </div>
    </div>
  );
};

export default Step2Roles;

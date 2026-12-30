// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { jwtDecode } from 'jwt-decode';
// import { useSelector } from 'react-redux';
// import { Container } from 'components/shared';

// // ELSTAR components

// import ActionBar from './ProjectList/components/ActionBar';
// import ProjectListContent from './ProjectList/components/ProjectListContent';
// import NewProjectDialog from './ProjectList/components/NewProjectDialog';

// const ProjectsListPage = () => {
//   const url = process.env.REACT_APP_API_URL;
//   const token = useSelector((state) => state.auth.session.token);
//   const decoded = jwtDecode(token);
//   const OrganisationAuthorizeKey = decoded?.CoreOrganisationID;

//   const [list, setList] = useState([]);
//   const [loading, setLoading] = useState(true);
// //
//   // ========================
//   // LOAD PROJECTS FROM BACKEND
//   // ========================
//   const loadProjects = async () => {
//     setLoading(true);
//     try {
//       const res = await axios.get(`${url}/service/hr/Project`, {
//         headers: { OrganisationAuthorizeKey },
//       });

//       const mapped = res.data.map((p) => ({
//         id: p.id,
//         name: p.title,
//         desc: p.description || p.subTitle || '',

//         totalTask: p.tasks?.total || 0,
//         completedTask: p.tasks?.done || 0,
//         progression:
//           p.tasks?.total > 0
//             ? Math.round((p.tasks.done / p.tasks.total) * 100)
//             : 0,

//         member:
//           p.members?.map((m) => ({
//             name: `${m.firstName} ${m.lastName}`,
//             img: null,
//           })) || [],

//         leaderName: `${p.leader?.firstName || ''} ${p.leader?.lastName || ''}`,
//         status: p.projectStatus?.status,
//         statusColor: p.projectStatus?.color,
//       }));

//       setList(mapped);
//     } catch (err) {
//       console.log('ERROR loading projects:', err);
//     }
//     setLoading(false);
//   };

//   useEffect(() => {
//     loadProjects();
//   }, []);

//   return (
//     <Container className="h-full">
//       <ActionBar />
//       <ProjectListContent externalData={list} loading={loading} />
//       <NewProjectDialog />
//     </Container>
//   );
// };

// export default ProjectsListPage;
import React from 'react';

const ProjectsListPage = () => {
  return <div>ProjectsListPage</div>;
};

export default ProjectsListPage;

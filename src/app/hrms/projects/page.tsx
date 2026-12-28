"use client";

import { useCallback, useEffect, useState } from "react";
import {
  hrmsClientGet,
  HrmsClientError,
} from "@/lib/hrms-api-client";
import type { Project } from "@/types/hrms";
import styles from "./projects.module.css";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await hrmsClientGet<Project[]>("/me/projects");
      setProjects(data);
    } catch (err) {
      if (err instanceof HrmsClientError) {
        setError(err.message ?? "Unable to load projects.");
      } else if (err instanceof Error) {
        setError(err.message ?? "Unable to load projects.");
      } else {
        setError("Unable to load projects.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadData} />;
  }

  const statusStyles: Record<string, string> = {
    PLANNED: styles.statusPlanned ?? "",
    ACTIVE: styles.statusActive ?? "",
    ON_HOLD: styles.statusOnHold ?? "",
    COMPLETED: styles.statusCompleted ?? "",
    CANCELLED: styles.statusCancelled ?? "",
  };

  return (
    <div className={styles.projectsPage}>
      <div className={styles.header}>
        <h1>Projects</h1>
        <p>View your project assignments and details.</p>
      </div>

      {error && <div className={styles.errorInline} role="alert">{error}</div>}

      <section className={styles.projectsSection} aria-labelledby="projects-heading">
        <h2 id="projects-heading">My Projects</h2>
        {projects.length === 0 ? (
          <p className={styles.empty}>No projects assigned to you.</p>
        ) : (
          <div className={styles.projectGrid}>
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                statusStyles={statusStyles}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function LoadingState() {
  return (
    <div className={styles.loadingState}>
      <p>Loading projects...</p>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className={styles.errorState}>
      <h2>Unable to load projects</h2>
      <p>{error}</p>
      <button type="button" onClick={onRetry}>Try again</button>
    </div>
  );
}

function ProjectCard({
  project,
  statusStyles,
}: {
  project: Project;
  statusStyles: Record<string, string>;
}) {
  return (
    <div className={styles.projectCard}>
      <div className={styles.cardHeader}>
        <h3>{project.name}</h3>
        <span className={`status ${statusStyles[project.status] ?? ""}`}>
          {project.status}
        </span>
      </div>
      <p className={styles.code}>Code: {project.code}</p>
      {project.description && (
        <p className={styles.description}>{project.description}</p>
      )}
      <div className={styles.cardDetails}>
        <div className={styles.detail}>
          <span className={styles.label}>Start</span>
          <span className={styles.value}>
            {project.startDate ? new Date(project.startDate).toLocaleDateString() : "-"}
          </span>
        </div>
        <div className={styles.detail}>
          <span className={styles.label}>End</span>
          <span className={styles.value}>
            {project.endDate ? new Date(project.endDate).toLocaleDateString() : "-"}
          </span>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { Section } from "@astryxdesign/core/Section";
import { VStack } from "@astryxdesign/core/VStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { Paper } from "@/lib/types";
import { getAllPapers } from "@/lib/db";
import { useBookmarks } from "@/lib/useBookmarks";
import PublicShell from "@/components/PublicShell";
import PaperCard from "@/components/PaperCard";
import { PaperGridSkeleton } from "@/components/LoadingSkeletons";

export default function SavedPage() {
  const [papersList, setPapersList] = useState<Paper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { bookmarks, toggleBookmark } = useBookmarks();
  const [search, setSearch] = useState("");

  useEffect(() => {
    getAllPapers()
      .then((data) => {
        setPapersList(data.filter((p) => p.status !== "archived"));
        setIsLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const savedPapers = papersList.filter((p) => bookmarks.has(p.id));
  const filteredPapers = savedPapers.filter((p) => {
    const trimmed = search.trim();
    if (!trimmed) return true;
    const q = trimmed.toLowerCase();
    return (
      (p.title || "").toLowerCase().includes(q) ||
      (p.department || "").toLowerCase().includes(q) ||
      (p.topics ?? []).some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <PublicShell search={search} onSearchChange={setSearch}>
      <Section paddingBlock={6} paddingInline={6} variant="transparent">
        <VStack gap={6} maxWidth={1280} width="100%" className="mx-auto">
          <VStack gap={1}>
            <Heading level={1}>Saved Papers</Heading>
            <Text color="secondary">
              Access your bookmarked question papers for quick reference.
            </Text>
          </VStack>

          {isLoading ? (
            <PaperGridSkeleton count={6} />
          ) : filteredPapers.length > 0 ? (
            <Grid
              columns={{ minWidth: 270, max: 3, repeat: "fill" }}
              gap={4}
            >
              {filteredPapers.map((paper, i) => (
                <PaperCard
                  key={paper.id}
                  paper={paper}
                  bookmarked
                  onToggleBookmark={() => toggleBookmark(paper.id)}
                  listView={false}
                  index={i}
                />
              ))}
            </Grid>
          ) : (
            <Card padding={6} elevation="low">
              <EmptyState
                title={
                  savedPapers.length > 0
                    ? "No matches found"
                    : "No saved papers yet"
                }
                description={
                  savedPapers.length > 0
                    ? "Try adjusting your search to find what you're looking for."
                    : "You haven't bookmarked any papers. Click the bookmark icon on any paper to save it here."
                }
                icon={
                  <Icon icon={BookmarkIcon} size="lg" color="secondary" />
                }
                actions={
                  savedPapers.length > 0 ? (
                    <Button
                      label="Clear Search"
                      variant="primary"
                      onClick={() => setSearch("")}
                    />
                  ) : (
                    <Button label="Browse Papers" variant="primary" href="/" />
                  )
                }
              />
            </Card>
          )}
        </VStack>
      </Section>
    </PublicShell>
  );
}

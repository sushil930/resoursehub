"use client";

import { useState } from "react";
import { Section } from "@astryxdesign/core/Section";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Link } from "@astryxdesign/core/Link";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import { Icon } from "@astryxdesign/core/Icon";
import { Layout, LayoutContent, LayoutFooter } from "@astryxdesign/core/Layout";
import { BookOpenIcon } from "@heroicons/react/24/outline";
import { addPaperRequest } from "@/lib/requests";
import { useToast } from "@/components/Toast";
import { EXAM_TYPE_OPTIONS } from "@/lib/data";

export default function Footer() {
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [year, setYear] = useState("");
  const [examType, setExamType] = useState<string>("End Semester");
  const { showToast } = useToast();

  const resetForm = () => {
    setSubjectName("");
    setCourse("");
    setSemester("");
    setYear("");
    setExamType("End Semester");
  };

  const handleSubmitRequest = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!subjectName.trim() || !course.trim() || !semester.trim() || !year.trim()) {
      showToast("Please fill in all required fields.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      await addPaperRequest({
        subjectName: subjectName.trim(),
        course: course.trim(),
        semester: semester.trim(),
        year: year.trim(),
        examType,
      });

      resetForm();
      setIsRequestModalOpen(false);
      showToast("Your request has been submitted! We'll try to add this paper soon.", "success");
    } catch (error) {
      console.error("Error submitting request:", error);
      showToast("There was an error submitting your request. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Section dividers={["top"]} padding={0} variant="section">
        <VStack
          as="footer"
          gap={6}
          paddingBlock={8}
          paddingInline={6}
          maxWidth={1280}
          width="100%"
          className="mx-auto"
        >
          <Grid columns={{ minWidth: 260, max: 2 }} gap={8}>
            <VStack gap={3}>
              <HStack gap={2} vAlign="center">
                <NavIcon icon={<Icon icon={BookOpenIcon} size="sm" />} />
                <Heading level={3}>
                  GGV PYQ Hub
                </Heading>
              </HStack>
              <Text type="supporting" color="secondary">
                An academic resource hub for Guru Ghasidas Vishwavidyalaya students. Browse,
                filter, and download Previous Year Question papers for end semester exams and
                class tests across all departments.
              </Text>
            </VStack>

            <VStack gap={3}>
              <Heading level={3}>
                Quick Links
              </Heading>
              <VStack gap={2} hAlign="start">
                <Link href="/" color="secondary">
                  Browse All Papers
                </Link>
                <Link href="/saved" color="secondary">
                  Saved Papers
                </Link>
                <Link href="/contributions" color="secondary">
                  Contributors
                </Link>
                <Button
                  label="Request a Paper"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsRequestModalOpen(true)}
                />
              </VStack>
            </VStack>
          </Grid>

          <Divider />

          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
            <Text type="supporting" color="secondary">
              © {new Date().getFullYear()} GGV PYQ Hub — Guru Ghasidas Vishwavidyalaya
            </Text>
            <Text type="supporting" color="secondary">
              For educational purposes only. We do not claim ownership of any uploaded content.
            </Text>
          </HStack>
        </VStack>
      </Section>

      <Dialog
        isOpen={isRequestModalOpen}
        onOpenChange={(open) => {
          setIsRequestModalOpen(open);
          if (!open) resetForm();
        }}
        purpose="form"
        width={480}
        padding={0}
      >
        <form onSubmit={handleSubmitRequest}>
          <Layout
            height="auto"
            header={
              <DialogHeader
                title="Request a Paper"
                subtitle="Let us know which question paper you need and we'll try to add it."
                hasDivider
                onOpenChange={setIsRequestModalOpen}
              />
            }
            content={
              <LayoutContent padding={5}>
                <VStack gap={4}>
                  <TextInput
                    label="Subject Name"
                    htmlName="subjectName"
                    isRequired
                    placeholder="e.g. Data Structures"
                    value={subjectName}
                    onChange={setSubjectName}
                  />

                  <Grid columns={{ minWidth: 160, max: 2 }} gap={4}>
                    <TextInput
                      label="Course"
                      htmlName="course"
                      isRequired
                      placeholder="e.g. B.Tech"
                      value={course}
                      onChange={setCourse}
                    />
                    <TextInput
                      label="Semester"
                      htmlName="semester"
                      isRequired
                      placeholder="e.g. 3"
                      value={semester}
                      onChange={setSemester}
                    />
                  </Grid>

                  <Grid columns={{ minWidth: 160, max: 2 }} gap={4}>
                    <TextInput
                      label="Year"
                      htmlName="year"
                      isRequired
                      placeholder="e.g. 2023"
                      value={year}
                      onChange={setYear}
                    />
                    <Selector
                      label="Exam Type"
                      htmlName="examType"
                      options={EXAM_TYPE_OPTIONS}
                      value={examType}
                      onChange={(val) => {
                        if (val) setExamType(val);
                      }}
                    />
                  </Grid>
                </VStack>
              </LayoutContent>
            }
            footer={
              <LayoutFooter hasDivider padding={4}>
                <HStack gap={2} hAlign="end">
                  <Button
                    label="Cancel"
                    variant="secondary"
                    onClick={() => setIsRequestModalOpen(false)}
                    isDisabled={isSubmitting}
                  />
                  <Button
                    type="submit"
                    label="Submit Request"
                    variant="primary"
                    isLoading={isSubmitting}
                  />
                </HStack>
              </LayoutFooter>
            }
          />
        </form>
      </Dialog>
    </>
  );
}

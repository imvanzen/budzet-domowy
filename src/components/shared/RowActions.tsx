"use client";

import Link from "next/link";
import { Button } from "@heroui/button";
import { button } from "@heroui/react";
import { HiOutlinePencil, HiOutlineTrash } from "react-icons/hi2";

type RowActionsProps = {
  editHref?: string;
  onEdit?: () => void;
  onDelete: () => void;
  isDisabled?: boolean;
};

export function RowActions({ editHref, onEdit, onDelete, isDisabled }: RowActionsProps) {
  return (
    <div className="flex shrink-0 gap-1 transition-opacity group-focus-within:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100">
      {editHref && (
        <Link
          href={editHref}
          aria-label="Edytuj"
          aria-disabled={isDisabled}
          className={button({ isIconOnly: true, size: "sm", variant: "light", isDisabled })}
        >
          <HiOutlinePencil className="text-base text-default-500" aria-hidden />
        </Link>
      )}
      {onEdit && (
        <Button isIconOnly size="sm" variant="light" aria-label="Edytuj" onPress={onEdit}>
          <HiOutlinePencil className="text-base text-default-500" aria-hidden />
        </Button>
      )}
      <Button
        isIconOnly
        size="sm"
        variant="light"
        aria-label="Usuń"
        isDisabled={isDisabled}
        onPress={onDelete}
      >
        <HiOutlineTrash className="text-base text-default-500" aria-hidden />
      </Button>
    </div>
  );
}

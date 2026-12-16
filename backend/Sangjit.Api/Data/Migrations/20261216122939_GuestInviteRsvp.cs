using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Sangjit.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class GuestInviteRsvp : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Attending",
                table: "Guests",
                type: "boolean",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "RsvpAt",
                table: "Guests",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "RsvpNote",
                table: "Guests",
                type: "character varying(300)",
                maxLength: 300,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "RsvpPax",
                table: "Guests",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Token",
                table: "Guests",
                type: "character varying(16)",
                maxLength: 16,
                nullable: false,
                defaultValue: "");

            // Existing guests get a random link token before the unique index goes on.
            migrationBuilder.Sql("""UPDATE "Guests" SET "Token" = substr(translate(md5(random()::text || "Id"::text), '01il', 'xyzw'), 1, 12) WHERE "Token" = '';""");

            migrationBuilder.CreateIndex(
                name: "IX_Guests_Token",
                table: "Guests",
                column: "Token",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Guests_Token",
                table: "Guests");

            migrationBuilder.DropColumn(
                name: "Attending",
                table: "Guests");

            migrationBuilder.DropColumn(
                name: "RsvpAt",
                table: "Guests");

            migrationBuilder.DropColumn(
                name: "RsvpNote",
                table: "Guests");

            migrationBuilder.DropColumn(
                name: "RsvpPax",
                table: "Guests");

            migrationBuilder.DropColumn(
                name: "Token",
                table: "Guests");
        }
    }
}

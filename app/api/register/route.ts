import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;

    if (!url || !secretKey) {
      console.error("Supabase environment variables are missing.");

      return NextResponse.json(
        { error: "Server configuration error." },
        { status: 500 }
      );
    }

    const supabase = createClient(url, secretKey);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Registration details must be valid JSON." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Registration details are invalid." },
        { status: 400 }
      );
    }

    const input = body as Record<string, unknown>;
    const optionalText = (value: unknown) => {
      if (value === undefined || value === null) return "";
      return typeof value === "string" ? value.trim() : null;
    };
    const full_name = typeof input.full_name === "string" ? input.full_name.trim() : "";
    const mobile = typeof input.mobile === "string" ? input.mobile.trim() : "";
    const emailValue = optionalText(input.email);
    const cityValue = optionalText(input.city);
    const requirementValue = optionalText(input.requirement);
    const password = typeof input.password === "string" ? input.password : "";

    if (!full_name || !mobile || !password) {
      return NextResponse.json(
        {
          error: "Name, mobile number and password are required.",
        },
        { status: 400 }
      );
    }

    if (emailValue === null || cityValue === null || requirementValue === null) {
      return NextResponse.json(
        { error: "Email, city and requirement must be text values." },
        { status: 400 }
      );
    }

    const email = emailValue;
    const city = cityValue;
    const requirement = requirementValue;

    if (full_name.length > 120) {
      return NextResponse.json(
        { error: "Name must be 120 characters or fewer." },
        { status: 400 }
      );
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      return NextResponse.json(
        {
          error: "Please enter a valid 10 digit mobile number.",
        },
        { status: 400 }
      );
    }

    if (
      (email &&
        (email.length > 254 ||
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) ||
      city.length > 100 ||
      requirement.length > 1000
    ) {
      return NextResponse.json(
        {
          error:
            "Enter a valid email address, city up to 100 characters, and requirement up to 1,000 characters.",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        {
          error: "Password must be at least 6 characters.",
        },
        { status: 400 }
      );
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { error: "Password must be 72 UTF-8 bytes or fewer." },
        { status: 400 }
      );
    }

    const { data: existingClient, error: checkError } = await supabase
      .from("clients")
      .select("id")
      .eq("mobile", mobile)
      .maybeSingle();

    if (checkError) {
      console.error("CHECK CLIENT ERROR:", checkError);

      return NextResponse.json(
        { error: "Registration could not be checked. Please try again." },
        { status: 500 }
      );
    }

    if (existingClient) {
      return NextResponse.json(
        {
          error: "This mobile number is already registered.",
        },
        { status: 409 }
      );
    }

    const password_hash = await bcrypt.hash(password, 12);

    const { data, error: insertError } = await supabase
      .from("clients")
      .insert({
        full_name,
        mobile,
        email: email || null,
        city: city || null,
        requirement: requirement || null,
        password_hash,
      })
      .select("id, full_name, mobile, email, city, requirement, created_at")
      .single();

    if (insertError) {
      console.error("INSERT CLIENT ERROR:", insertError);

      if (insertError.code === "23505") {
        return NextResponse.json(
          { error: "This mobile number is already registered." },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Registration could not be saved. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful.",
        client: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return NextResponse.json(
      { error: "Something went wrong while registering. Please try again." },
      { status: 500 }
    );
  }
}